import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import logger from '@/lib/logger';
import { captureServerError } from '../monitoring';
import { AUTH_COOKIE, verifyAccessToken } from '../lib/session';

const RATE_LIMIT_WINDOW = 60000;
const MAX_MESSAGES_PER_WINDOW = 100;
const MAX_MESSAGE_BYTES = 1024 * 1024;

function parseCookieValue(cookieHeader: string | undefined, key: string): string | null {
  if (!cookieHeader) {
    return null;
  }

  const parts = cookieHeader.split(';').map((part) => part.trim());
  const match = parts.find((part) => part.startsWith(`${key}=`));
  return match ? decodeURIComponent(match.slice(key.length + 1)) : null;
}

function broadcastPresence(
  activeSockets: Set<WebSocket>,
  userId: string,
  status: string,
  isOnline: boolean,
) {
  const presencePayload = JSON.stringify({
    type: 'presence',
    data: {
      userId,
      status,
      isOnline,
      lastSeen: new Date().toISOString(),
    },
  });

  activeSockets.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(presencePayload);
    }
  });
}

/**
 * Ana HTTP sunucusuna /ws yolunda kimlik doğrulamalı WebSocket sunucusunu bağlar:
 * origin kısıtı, HttpOnly çerezden token doğrulama, mesaj boyutu limiti,
 * basit mesaj rate limiti ve presence yayını.
 */
export function attachWebSocketServer(server: http.Server, allowedOrigins: string[]): WebSocketServer {
  const wss = new WebSocketServer({ server, path: '/ws' });

  const activeSockets = new Set<WebSocket>();
  // Rate limit tracking
  const messageCounts = new Map<WebSocket, { count: number; lastReset: number }>();

  wss.on('connection', (ws: WebSocket, req: http.IncomingMessage) => {
    // Cross-Site WebSocket Hijacking koruması: çerez tabanlı auth olduğu için Origin zorunlu ve izinli olmalı
    const origin = req.headers.origin;
    if (!origin || !allowedOrigins.includes(origin)) {
      ws.close(4003, 'Forbidden origin');
      return;
    }

    // Token yalnızca HttpOnly çerezden okunur — URL query string'de JWT kabul edilmez (log/referer sızıntısı)
    const token = parseCookieValue(req.headers.cookie, AUTH_COOKIE);
    let authenticatedUserId: number | null = null;

    if (token) {
      try {
        authenticatedUserId = verifyAccessToken(token).userId;
      } catch {
        ws.close(4001, 'Unauthorized: Invalid Token');
        return;
      }
    } else {
      ws.close(4001, 'Unauthorized: Missing Token');
      return;
    }

    logger.info('Client connected to WebSocket');
    activeSockets.add(ws);
    messageCounts.set(ws, { count: 0, lastReset: Date.now() });

    if (authenticatedUserId !== null) {
      broadcastPresence(activeSockets, String(authenticatedUserId), 'online', true);
    }

    ws.on('message', (message) => {
      // Message size limit (1MB)
      const messageSize = typeof message === 'string'
        ? Buffer.byteLength(message)
        : Array.isArray(message)
          ? message.reduce((size, part) => size + part.byteLength, 0)
          : message.byteLength;
      if (messageSize > MAX_MESSAGE_BYTES) {
        logger.warn('Message too large, dropping connection');
        ws.close(1009, 'Message too large');
        return;
      }

      // Basic Rate Limiting
      const now = Date.now();
      const stats = messageCounts.get(ws);
      if (stats) {
        if (now - stats.lastReset > RATE_LIMIT_WINDOW) {
          stats.count = 0;
          stats.lastReset = now;
        }
        stats.count++;
        if (stats.count > MAX_MESSAGES_PER_WINDOW) {
          logger.warn('Rate limit exceeded for client');
          ws.send(JSON.stringify({ type: 'error', message: 'Rate limit exceeded' }));
          return;
        }
      }

      try {
        const parsed = JSON.parse(message.toString()) as { type?: string; data?: Record<string, unknown> };

        if (parsed.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', data: { timestamp: new Date().toISOString() } }));
          return;
        }

        if (parsed.type === 'presence' && authenticatedUserId !== null) {
          broadcastPresence(
            activeSockets,
            String(authenticatedUserId),
            typeof parsed.data?.status === 'string' ? parsed.data.status : 'online',
            true,
          );
        }
      } catch {
        ws.send(JSON.stringify({
          type: 'error',
          data: { message: 'Geçersiz WebSocket mesaj formatı.' },
        }));
      }
    });

    ws.on('close', () => {
      activeSockets.delete(ws);
      messageCounts.delete(ws);

      if (authenticatedUserId !== null) {
        broadcastPresence(activeSockets, String(authenticatedUserId), 'offline', false);
      }

      logger.info('Client disconnected from WebSocket');
    });

    ws.on('error', (error) => {
      captureServerError(error, { scope: 'websocket' });
      logger.error(`WebSocket error: ${error}`);
    });
  });

  return wss;
}
