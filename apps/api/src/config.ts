import { resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.string().startsWith('postgresql://'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5180),
  HOST: z.string().default('127.0.0.1'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PRIVATE_MEDIA_ROOT: z.string().min(1), PUBLIC_MEDIA_ROOT: z.string().min(1),
  ADMIN_ORIGIN: z.string().url(), PUBLIC_ORIGIN: z.string().url(),
});
export type Config = ReturnType<typeof loadConfig>;
function contains(parent: string, child: string) {
  const path = relative(parent, child);
  return path === '' || (!path.startsWith('..') && !isAbsolute(path));
}
export function loadConfig(input: NodeJS.ProcessEnv = process.env) {
  const parsed = schema.parse(input);
  const privateRoot = resolve(parsed.PRIVATE_MEDIA_ROOT);
  const publicRoot = resolve(parsed.PUBLIC_MEDIA_ROOT);
  const webRoot = fileURLToPath(new URL('../../web/', import.meta.url));
  for (const root of [privateRoot, publicRoot]) {
    if (contains(webRoot, root)) throw new Error('Media roots must be outside the web application.');
    if (/(^|[\\/])(browser-profiles|pr-c1-cdp|user data|[^\\/]*browser-profile[^\\/]*|[^\\/]*qa-profile[^\\/]*)([\\/]|$)/i.test(root)) throw new Error('Browser and QA profile paths are excluded.');
  }
  if (contains(privateRoot, publicRoot) || contains(publicRoot, privateRoot)) throw new Error('Private and public media roots must be separate.');
  if (parsed.NODE_ENV === 'production' && (new URL(parsed.ADMIN_ORIGIN).protocol !== 'https:' || new URL(parsed.PUBLIC_ORIGIN).protocol !== 'https:')) throw new Error('Production origins require HTTPS.');
  return { databaseUrl: parsed.DATABASE_URL, port: parsed.PORT, host: parsed.HOST, production: parsed.NODE_ENV === 'production', privateRoot, publicRoot, adminOrigin: new URL(parsed.ADMIN_ORIGIN).origin, publicOrigin: new URL(parsed.PUBLIC_ORIGIN).origin, rateNamespace: '' };
}
