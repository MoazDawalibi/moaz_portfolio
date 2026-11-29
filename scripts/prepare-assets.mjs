import sharp from 'sharp';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const source = 'C:/Projects/Basma/Internal/Website/src/assets/images/moaz-founder.png';
const destination = 'apps/web/public/media';
await mkdir(destination, { recursive: true });
const original = await readFile(source);
for (const width of [480, 800]) {
  const output = `${destination}/moaz-${width}.webp`;
  await sharp(original).resize({ width }).webp({ quality: 88 }).toFile(output);
}
await writeFile('assets/PORTRAIT_PROVENANCE.json', JSON.stringify({
  source, sha256: createHash('sha256').update(original).digest('hex'),
  authorization: 'Owner Phase 1 request, 29 November 2026. Provisional local prototype only. Public permission pending.',
  operations: 'Aspect-preserving resize and WebP encoding. No face generation, retouching, background removal or relighting. Display crop is CSS only.',
  derivatives: [480, 800].map(width => `${destination}/moaz-${width}.webp`),
  alt: { en: 'Moaz Dawalibi seated in a dark suit in a studio portrait.', ar: 'معاذ دواليبي جالس ببدلة داكنة في صورة استوديو شخصية.' },
}, null, 2));
