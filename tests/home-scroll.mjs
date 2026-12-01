import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:5173';
const directory = `evidence/phase-2-motion-${new Date().toISOString().replace(/[:.]/g, '-')}`;
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: directory, size: { width: 1440, height: 900 } } });
const page = await context.newPage();
try {
  await page.goto(`${base}/en`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let position = 0; position < maxScroll; position += 350) {
    await page.mouse.wheel(0, 350);
    await page.waitForTimeout(180);
  }
  await page.waitForTimeout(1000);
  const reachedEnd = await page.evaluate(() => Math.abs(scrollY - (document.documentElement.scrollHeight - innerHeight)) < 20);
  if (!reachedEnd) throw new Error('Full-page scroll did not reach the footer');
  const video = page.video();
  await context.close();
  const path = await video.path();
  await writeFile(`${directory}/README.txt`, `Actual Chrome recording of the English 1440×900 production homepage from hero through footer. Source: ${base}/en. No synthetic animation frames.\n${path}\n`);
  console.log(path);
} finally {
  if (context.pages().length) await context.close();
  await browser.close();
}
