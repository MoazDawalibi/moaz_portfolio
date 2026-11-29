import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const directory = `evidence/studies-${new Date().toISOString().replace(/[:.]/g, '-')}`;
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const direction of ['a', 'b', 'c']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:5173/studies/phase-1-1.html?direction=${direction}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${directory}/direction-${direction}.png` });
    await page.close();
  }
  await writeFile(`${directory}/README.txt`, 'Three lightweight HTML/canvas creative studies, 1440 × 900, original portrait RGB with SVG mask. These are composition studies; the selected B direction was subsequently implemented with Three.js.\n');
} finally { await browser.close(); }
console.log(directory);
