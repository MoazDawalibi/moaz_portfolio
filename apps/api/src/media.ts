import { createHash, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Config } from './config.js';

export type CheckedFile = { bytes: Buffer; mimeType: string; originalName: string; sha256: string };
export function checkUpload(bytes: Buffer, originalName: string, purpose: 'public' | 'private'): CheckedFile {
  const max = purpose === 'public' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
  if (!bytes.length || bytes.length > max) throw new Error('Unsupported file size.');
  const signature = bytes.subarray(0, 16);
  const mimeType = signature.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ? 'image/png'
    : signature.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')) ? 'image/jpeg'
    : signature.subarray(0, 4).toString() === 'RIFF' && signature.subarray(8, 12).toString() === 'WEBP' ? 'image/webp'
    : signature.subarray(0, 5).toString() === '%PDF-' ? 'application/pdf' : '';
  if (!mimeType || (purpose === 'public' && mimeType === 'application/pdf')) throw new Error('Unsupported file signature.');
  const safeName = originalName.replace(/[\\/\x00-\x1f]/g, '_').slice(0, 255);
  return { bytes, mimeType, originalName: safeName, sha256: createHash('sha256').update(bytes).digest('hex') };
}
export async function optimizePublic(file: CheckedFile): Promise<CheckedFile> {
  try {
    const meta = await sharp(file.bytes, { limitInputPixels: 24_000_000 }).metadata();
    if (!meta.width || !meta.height || meta.width * meta.height > 24_000_000) throw new Error('Invalid image dimensions.');
    const bytes = await sharp(file.bytes).rotate().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    return { bytes, mimeType: 'image/webp', originalName: file.originalName, sha256: createHash('sha256').update(bytes).digest('hex') };
  } catch { throw new Error('Invalid image data.'); }
}
export async function storeFile(config: Config, file: CheckedFile, purpose: 'public' | 'private') {
  const root = purpose === 'public' ? config.publicRoot : config.privateRoot;
  await mkdir(root, { recursive: true, mode: 0o700 });
  const key = `${randomUUID()}${file.mimeType === 'application/pdf' ? '.pdf' : file.mimeType === 'image/webp' ? '.webp' : file.mimeType === 'image/png' ? '.png' : '.jpg'}`;
  const handle = await open(join(root, key), 'wx', 0o600);
  try { await handle.writeFile(file.bytes); await handle.sync(); }
  catch (error) { await handle.close(); await unlink(join(root, key)).catch(() => undefined); throw error; }
  await handle.close();
  return key;
}
export async function getFile(config: Config, key: string, purpose: 'public' | 'private') {
  if (!/^[0-9a-f-]{36}\.(pdf|webp|png|jpg)$/.test(key)) throw new Error('Invalid storage key.');
  return readFile(join(purpose === 'public' ? config.publicRoot : config.privateRoot, key));
}
