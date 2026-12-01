import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { PrismaClient, AdminUser } from '@prisma/client';
import type { Config } from './config.js';

export const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
export const token = () => randomBytes(32).toString('base64url');
export function equalHash(left: string, right: string) {
  const a = Buffer.from(left, 'hex'); const b = Buffer.from(right, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
export type AuthRequest = Request & { admin?: AdminUser; sessionId?: string };
export function sessionMiddleware(db: PrismaClient) {
  return async (req: AuthRequest, _res: Response, next: NextFunction) => {
    try {
      const raw = req.cookies?.['moaz_admin'] as string | undefined;
      if (raw && raw.length < 200) {
        const session = await db.adminSession.findUnique({ where: { tokenHash: hash(raw) }, include: { user: true } });
        if (session && !session.revokedAt && session.expiresAt > new Date() && session.user.active) {
          req.admin = session.user; req.sessionId = session.id;
        }
      }
      next();
    } catch (error) { next(error); }
  };
}
export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.admin || !req.sessionId) { res.status(401).json({ error: 'Authentication required.' }); return; }
  next();
}
export function requireMutationProtection(db: PrismaClient, config: Config) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (req.method === 'GET' || req.method === 'HEAD') { next(); return; }
      if (req.headers.origin !== config.adminOrigin) { res.status(403).json({ error: 'Invalid origin.' }); return; }
      if (!req.sessionId) { res.status(401).json({ error: 'Authentication required.' }); return; }
      const value = req.header('x-csrf-token');
      const session = await db.adminSession.findUnique({ where: { id: req.sessionId }, select: { csrfHash: true } });
      if (!value || !session || !equalHash(hash(value), session.csrfHash)) { res.status(403).json({ error: 'Invalid CSRF token.' }); return; }
      next();
    } catch (error) { next(error); }
  };
}
export function cookieOptions(config: Config) {
  return { httpOnly: true, secure: config.production, sameSite: 'lax' as const, path: '/v1/admin', maxAge: 1000 * 60 * 60 * 12 };
}
export async function rateLimit(db: PrismaClient, key: string, limit: number, windowMs: number) {
  const now = new Date(); const resetAt = new Date(now.getTime() + windowMs);
  const hashedKey = hash(key);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimitWindow" ("key", "count", "reset_at") VALUES (${hashedKey}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimitWindow"."reset_at" <= ${now} THEN 1 ELSE "RateLimitWindow"."count" + 1 END,
      "reset_at" = CASE WHEN "RateLimitWindow"."reset_at" <= ${now} THEN ${resetAt} ELSE "RateLimitWindow"."reset_at" END
    RETURNING "count"`;
  return (rows[0]?.count ?? limit + 1) <= limit;
}
