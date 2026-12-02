import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { ZodError } from 'zod';
import type { PrismaClient } from '@prisma/client';
import type { Config } from './config.js';
import { publicRouter } from './public.js';
import { adminRouter } from './admin.js';

export function createApp(db: PrismaClient, config: Config) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origin = req.headers.origin;
    const allowedOrigins = req.path.startsWith('/v1/admin') ? [config.adminOrigin] : [config.publicOrigin, config.adminOrigin];
    if (origin && allowedOrigins.includes(origin)) {
      res.set('Access-Control-Allow-Origin', origin).set('Vary', 'Origin').set('Access-Control-Allow-Credentials', 'true');
      res.set('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key, X-CSRF-Token');
      res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    }
    if (req.method === 'OPTIONS') { res.sendStatus(origin && allowedOrigins.includes(origin) ? 204 : 403); return; }
    next();
  });
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.get('/health/live', (_req, res) => res.json({ ok: true }));
  app.get('/health/ready', async (_req, res) => { await db.$queryRaw`SELECT 1`; res.json({ ok: true }); });
  app.use('/v1/public', publicRouter(db, config));
  app.use('/v1/admin', adminRouter(db, config));
  app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));
  const errors: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof ZodError || error instanceof SyntaxError || error instanceof multer.MulterError) { res.status(422).json({ error: 'Invalid input.' }); return; }
    if (error instanceof Error && (error.message.startsWith('Unsupported file') || error.message.startsWith('Invalid image'))) { res.status(422).json({ error: error.message }); return; }
    if (error instanceof Error && error.message.includes('Unique constraint')) { res.status(409).json({ error: 'Conflict.' }); return; }
    console.error('API request failed:', error instanceof Error ? error.name : 'Unknown error');
    res.status(503).json({ error: 'Service unavailable.' });
  };
  app.use(errors);
  return app;
}
