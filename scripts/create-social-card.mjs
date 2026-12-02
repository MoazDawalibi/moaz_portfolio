import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const mark = await readFile('apps/web/public/identity/md-monogram.svg', 'utf8');
const path = mark.match(/<path[^>]+d="([^"]+)"/)?.[1];
if (!path) throw new Error('MD monogram path is missing.');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#050507"/>
  <path d="M72 72H1128M72 558H1128" stroke="#5d4c68"/>
  <g transform="translate(73 166) scale(3.35)"><path d="${path}" fill="none" stroke="#f5f5f7" stroke-width="8" stroke-linejoin="miter"/></g>
  <path d="M438 119V510" stroke="#a878cb" stroke-width="2"/>
  <text x="483" y="276" fill="#f5f5f7" font-family="Arial, sans-serif" font-size="76" letter-spacing="-3">Moaz Dawalibi</text>
  <text x="486" y="333" fill="#c4b8cb" font-family="Arial, sans-serif" font-size="27" letter-spacing="2">SOFTWARE DEVELOPER · FOUNDER</text>
  <text x="487" y="495" fill="#a878cb" font-family="Arial, sans-serif" font-size="20" letter-spacing="4">BASMA / BASMA ACADEMY</text>
</svg>`;
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('apps/web/public/identity/social-card.png');
