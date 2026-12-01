import { randomBytes } from 'node:crypto';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import type { PrismaClient } from '@prisma/client';
import { inquirySchema } from '@moaz/shared';
import type { Config } from './config.js';
import { checkUpload, storeFile, type CheckedFile } from './media.js';
import { hash } from './security.js';

export class InquiryConflict extends Error {}
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value !== null && typeof value === 'object') return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(',')}}`;
  return JSON.stringify(value);
}
export async function createInquiry(db: PrismaClient, config: Config, raw: unknown, key: string, upload?: { buffer: Buffer; originalname: string }) {
  const data = inquirySchema.parse(raw);
  if (data.website) throw new Error('Invalid submission.');
  const file: CheckedFile | undefined = upload ? checkUpload(upload.buffer, upload.originalname, 'private') : undefined;
  const payloadHash = hash(canonicalJson(data) + (file?.sha256 ?? ''));
  const previous = await db.projectInquiry.findUnique({ where: { idempotencyKey: key }, select: { reference: true, payloadHash: true } });
  if (previous) {
    if (previous.payloadHash !== payloadHash) throw new InquiryConflict('Idempotency key belongs to a different submission.');
    return { reference: previous.reference, repeated: true };
  }
  let storageKey: string | undefined;
  try {
    if (file) storageKey = await storeFile(config, file, 'private');
    const reference = `MD-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${randomBytes(5).toString('hex').toUpperCase()}`;
    const created = await db.$transaction(async tx => tx.projectInquiry.create({
      data: {
        reference, idempotencyKey: key, payloadHash, locale: data.locale,
        fullName: data.fullName, company: data.company || null, email: data.email.toLowerCase(), phone: data.phone || null,
        contactMethod: data.contactMethod, category: data.category, title: data.title, description: data.description,
        objective: data.objective, referenceUrl: data.reference || null, services: data.services,
        budget: data.budget, timeline: data.timeline, requirements: data.requirements || null, consentAt: new Date(),
        history: { create: { to: 'NEW' } },
        ...(file && storageKey ? { attachments: { create: { storageKey, originalName: file.originalName, mimeType: file.mimeType, byteSize: file.bytes.length, sha256: file.sha256 } } } : {}),
      }, select: { reference: true },
    }));
    return { reference: created.reference, repeated: false };
  } catch (error) {
    if (storageKey) await unlink(join(config.privateRoot, storageKey)).catch(() => undefined);
    const raced = await db.projectInquiry.findUnique({ where: { idempotencyKey: key }, select: { reference: true, payloadHash: true } });
    if (raced) {
      if (raced.payloadHash !== payloadHash) throw new InquiryConflict('Idempotency key belongs to a different submission.');
      return { reference: raced.reference, repeated: true };
    }
    throw error;
  }
}
