import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import logger from '@/lib/logger';
import { env } from '@/config/env';
import { securityHeadersMiddleware } from '@/lib/security/headers';
import { appRouter } from './router';
import { createContext } from './context';
import { captureServerError } from './monitoring';
import { csrfProtection } from './csrf';
import { authRestRouter } from './routes/auth.rest';
import { systemRouter } from './routes/system.routes';

/**
 * Express uygulamasını kurar: güvenlik middleware zinciri (CORS, güvenlik
 * başlıkları, CSRF), REST auth uçları, tRPC mount, sistem uçları ve global
 * hata yakalayıcı. HTTP sunucusu server.ts içinde bu uygulama ile oluşturulur.
 */
export function createApp(): express.Express {
  const app = express();
  const allowedOrigins = env.corsOrigins;

  // Reverse proxy (nginx/Vercel) arkasında doğru istemci IP'si için
  if (env.isProduction) {
    app.set('trust proxy', 1);
  }
  app.disable('x-powered-by');

  app.use(cors({
    origin: allowedOrigins,
    credentials: true,
  }));

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // --- SECURITY MIDDLEWARES ---

  // 1. Security Headers (CORS, CSP, XSS protection, HSTS, etc.)
  const applySecHeaders = securityHeadersMiddleware({
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });
  app.use((_req: Request, res: Response, next: NextFunction) => {
    applySecHeaders(res);
    next();
  });

  // 2. CSRF Protection (double-submit cookie) — REST auth VE tRPC mutation'ları korunur
  app.use(csrfProtection({ excludePaths: ['/health'] }));

  // --- REST AUTH API ---
  app.use('/api/auth', authRestRouter);

  // tRPC middleware
  app.use(
    '/api/trpc',
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  // Sistem uçları: /sitemap-locations.xml ve /health
  app.use(systemRouter);

  // Global hata yakalayıcı
  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    captureServerError(error, { scope: 'express' });
    logger.error(error instanceof Error ? error.stack || error.message : String(error));

    res.status(500).json({
      message: 'Sunucu tarafında beklenmeyen bir hata oluştu.',
    });
  });

  return app;
}
