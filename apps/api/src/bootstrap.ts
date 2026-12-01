import argon2 from 'argon2';
import { z } from 'zod';
import { db } from './db.js';
import { loadConfig } from './config.js';

async function main() {
  loadConfig();
  const email = z.string().email().parse(process.env.ADMIN_BOOTSTRAP_EMAIL).toLowerCase();
  const password = z.string().min(16).max(200).parse(process.env.ADMIN_BOOTSTRAP_PASSWORD);
  if (await db.adminUser.count()) throw new Error('Administrator already exists; bootstrap is one-time only.');
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  await db.adminUser.create({ data: { email, passwordHash } });
  console.log('Initial administrator created. Clear bootstrap credentials from the environment.');
}
main().catch(error => { console.error(error instanceof Error ? error.message : 'Bootstrap failed.'); process.exitCode = 1; }).finally(() => db.$disconnect());
