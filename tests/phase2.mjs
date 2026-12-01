import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:5173';
const run = new Date().toISOString().replace(/[:.]/g, '-');
const directory = `evidence/phase-2-review-${run}`;
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const result = { base, browser: browser.version(), layouts: [], checks: [], pageErrors: [] };
const check = async (name, task) => {
  try { await task(); result.checks.push({ name, result: 'pass' }); }
  catch (error) { result.checks.push({ name, result: 'fail', error: String(error) }); }
};
try {
  for (const locale of ['en', 'ar']) {
    for (const width of [1440, 1280, 768, 390, 360]) {
      const context = await browser.newContext({ viewport: { width, height: width <= 390 ? 844 : 1000 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.on('pageerror', error => result.pageErrors.push({ locale, width, message: error.message }));
      await page.goto(`${base}/${locale}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      result.layouts.push({ locale, width, overflow, violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) })) });
      await page.screenshot({ path: `${directory}/${locale}-home-${width}.png`, fullPage: true });
      if (width === 1440 || width === 390) await page.screenshot({ path: `${directory}/${locale}-hero-${width}.png` });
      if (width === 1440 || width === 390) {
        await page.locator('.scroll-cue').click();
        await page.waitForTimeout(1000);
        await page.screenshot({ path: `${directory}/${locale}-about-${width}.png` });
      }
      await context.close();
    }
  }
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', error => result.pageErrors.push({ page: page.url(), message: error.message }));
  await check('six primary homepage sections and localized SSR', async () => {
    for (const locale of ['en', 'ar']) {
      const response = await fetch(`${base}/${locale}`);
      const html = await response.text();
      expect(response.status).toBe(200);
      expect(html).toContain(`dir="${locale === 'ar' ? 'rtl' : 'ltr'}"`);
      expect(html).toContain(locale === 'ar' ? 'معاذ' : 'Moaz');
      await page.goto(`${base}/${locale}`);
      await expect(page.locator('main > section, main > .experience > section')).toHaveCount(6);
    }
  });
  await check('all public routes respond and unknown project returns 404', async () => {
    for (const locale of ['en', 'ar']) for (const path of ['/projects', '/projects/study-mate', '/resume', '/start-a-project', '/privacy']) {
      expect((await fetch(`${base}/${locale}${path}`)).status).toBe(200);
    }
    expect((await fetch(`${base}/en/projects/unknown`)).status).toBe(404);
    expect((await fetch(`${base}/xx/projects`)).status).toBe(404);
  });
  await check('language switching preserves project detail', async () => {
    await page.goto(`${base}/en/projects/study-mate`);
    await page.getByRole('link', { name: 'العربية', exact: true }).click();
    await expect(page).toHaveURL(`${base}/ar/projects/study-mate`);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });
  await check('project search, filters and empty state', async () => {
    await page.goto(`${base}/en/projects`);
    await page.getByRole('searchbox').fill('Study Mate');
    await expect(page.locator('.library-item')).toHaveCount(1);
    await page.getByRole('searchbox').fill('no matching project');
    await expect(page.locator('.empty-state')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.locator('.library-item')).toHaveCount(4);
    await page.getByLabel('Category').selectOption('website');
    await expect(page.locator('.library-item')).toHaveCount(1);
  });
  await check('optional project fields are omitted', async () => {
    await page.goto(`${base}/en/projects/study-mate`);
    await expect(page.getByRole('heading', { name: 'Challenge' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Outcome' })).toHaveCount(0);
  });
  await check('multi-step inquiry validates and preserves entries without claiming submission', async () => {
    await page.goto(`${base}/en/start-a-project`);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
    await page.getByLabel('Full name').fill('Test Person');
    await page.getByLabel('Email address').fill('test@example.com');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Project category').selectOption('Web application');
    await page.getByLabel('Project title').fill('A useful product');
    await page.getByLabel('Project description').fill('A detailed explanation of a useful product.');
    await page.getByLabel('Business objective').fill('Simplify operations');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Design').check();
    await page.getByLabel('Estimated budget').selectOption('flexible');
    await page.getByLabel('Expected timeline').selectOption('flexible');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('Test Person')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Submission unavailable' })).toBeDisabled();
    await expect(page.getByText('No information has been sent.', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByLabel('Full name')).toHaveValue('Test Person');
  });
  for (const [path, filename] of [['/en/projects','projects'], ['/en/projects/study-mate','project-detail'], ['/en/resume','resume'], ['/en/start-a-project','inquiry'], ['/ar/start-a-project','inquiry-ar'], ['/en/privacy','privacy']]) {
    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    result.layouts.push({ route: path, width: 1280, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) })) });
    await page.screenshot({ path: `${directory}/${filename}.png`, fullPage: true });
  }
  await context.close();
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const mobilePage = await mobile.newPage();
  for (const locale of ['en', 'ar']) for (const [path, name] of [['/projects','projects'], ['/projects/study-mate','project-detail'], ['/resume','resume'], ['/start-a-project','inquiry'], ['/privacy','privacy']]) {
    await mobilePage.goto(`${base}/${locale}${path}`, { waitUntil: 'networkidle' });
    const axe = await new AxeBuilder({ page: mobilePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    result.layouts.push({ route: `/${locale}${path}`, width: 390, overflow: await mobilePage.evaluate(() => document.documentElement.scrollWidth > innerWidth), violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) })) });
    await mobilePage.screenshot({ path: `${directory}/${locale}-${name}-390.png`, fullPage: true });
  }
  await mobile.close();
} finally {
  await browser.close();
  await writeFile(`${directory}/results.json`, JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ directory, checks: result.checks, layoutIssues: result.layouts.filter(l => l.overflow || l.violations.length), pageErrors: result.pageErrors }, null, 2));
  if (result.checks.some(c => c.result === 'fail') || result.layouts.some(l => l.overflow || l.violations.length) || result.pageErrors.length) process.exitCode = 1;
}
