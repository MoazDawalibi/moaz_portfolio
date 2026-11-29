import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const directory = `evidence/motion-${new Date().toISOString().replace(/[:.]/g, '-')}`;
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: directory, size: { width: 1440, height: 900 } } });
const page = await context.newPage();
await page.goto('http://127.0.0.1:5173/en', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.mouse.move(900, 350);
await page.mouse.move(1300, 650, { steps: 50 });
await page.waitForTimeout(1000);
for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 20); await page.waitForTimeout(70); }
await page.waitForTimeout(1800);
for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, -20); await page.waitForTimeout(50); }
await page.waitForTimeout(1000);
const video = page.video();
await context.close();
const path = await video.path();
await browser.close();
await writeFile(`${directory}/README.txt`, 'Actual browser recording: English 1440×900, production build, pointer response, native scroll morph to connected architectural terraces and return. Captured locally in headless Chrome; desktop hardware, not a physical phone.\n' + path);
console.log(path);
