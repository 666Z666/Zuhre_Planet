import 'dotenv/config';
import http from 'http';
import logger from '@/lib/logger';
import { env, validateEnvOnStartup } from '@/config/env';
import { captureServerError, initServerMonitoring } from './monitoring';
import { createApp } from './app';
import { attachWebSocketServer } from './realtime/websocket';

validateEnvOnStartup();
initServerMonitoring();

const port = env.port;
const app = createApp();
const server = http.createServer(app);

// WebSocket sunucusu: origin kısıtı + çerez doğrulama + presence
attachWebSocketServer(server, env.corsOrigins);

process.on('unhandledRejection', (error) => {
  captureServerError(error, { scope: 'process', type: 'unhandledRejection' });
});

process.on('uncaughtException', (error) => {
  captureServerError(error, { scope: 'process', type: 'uncaughtException' });
});

server.listen(port, () => {
  logger.info(`Server listening on port ${port}`);
  logger.info(`tRPC endpoint: http://localhost:${port}/api/trpc`);
  logger.info(`WebSocket endpoint: ws://localhost:${port}/ws`);
});
