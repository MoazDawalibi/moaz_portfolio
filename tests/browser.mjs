import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:5173';
const run = new Date().toISOString().replace(/[:.]/g, '-');
const directory = `evidence/review-${run}`;
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { browser: browser.version(), base, timestamp: run, layouts: [], checks: [], errors: [] };
const verify = async (name, task) => {
  try { await task(); report.checks.push({ name, result: 'pass' }); }
  catch (error) { report.checks.push({ name, result: 'fail', error: error.message }); }
};
try {
  for (const locale of ['en', 'ar']) {
    for (const width of [1440, 1280, 768, 390, 360]) {
      const context = await browser.newContext({ viewport: { width, height: width <= 390 ? 844 : 1000 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
      const page = await context.newPage();
      page.on('pageerror', error => report.errors.push({ locale, width, message: error.message }));
      await page.goto(`${base}/${locale}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-scene-status', 'live');
      await page.waitForTimeout(600);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      report.layouts.push({ locale, width, overflow, violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.map(n => n.target) })) });
      await page.screenshot({ path: `${directory}/${locale}-${width}-hero.png` });
      await page.screenshot({ path: `${directory}/${locale}-${width}-full.png`, fullPage: true });
      if (width === 1440 || width === 390) {
        await page.locator('.scroll-cue').click();
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `${directory}/${locale}-${width}-paths.png` });
        const progress = Number(await page.locator('[data-scene-status]').getAttribute('data-progress'));
        report.checks.push({ name: `${locale} ${width} scroll morph reaches connected architecture`, result: progress > .95 ? 'pass' : 'fail', progress });
      }
      await context.close();
    }
  }

  await verify('SSR sends both languages, metadata and directions; invalid locale is 404', async () => {
    for (const [locale, name, dir] of [['en', 'Moaz', 'ltr'], ['ar', 'معاذ', 'rtl']]) {
      const response = await fetch(`${base}/${locale}`);
      const html = await response.text();
      expect(response.status).toBe(200); expect(html).toContain(name); expect(html).toContain(`dir="${dir}"`); expect(html).toContain('<title>'); expect(html).toContain('noindex');
    }
    expect((await fetch(`${base}/xx`)).status).toBe(404);
    expect((await fetch(`${base}/en/preview/unknown`)).status).toBe(404);
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await verify('Keyboard skip link and mobile menu: Enter, Escape and returned focus', async () => {
    await page.goto(`${base}/en`);
    await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-scene-status', 'live');
    await page.keyboard.press('Tab'); await expect(page.locator('.skip-link')).toBeFocused();
    await page.keyboard.press('Enter'); await expect(page.locator('#main')).toBeFocused();
    await page.locator('.menu-toggle').focus(); await page.keyboard.press('Enter');
    await expect(page.locator('#main-navigation')).toBeVisible();
    await page.keyboard.press('Escape'); await expect(page.locator('.menu-toggle')).toBeFocused();
    await expect(page.locator('#main-navigation')).toBeHidden();
  });
  await verify('Language switch preserves project destination and hash', async () => {
    await page.goto(`${base}/en/projects`);
    const projectPath = await page.locator('.library-item a').first().getAttribute('href');
    expect(projectPath).toMatch(/^\/en\/projects\/[a-z0-9-]+$/);
    await page.goto(`${base}${projectPath}`);
    const alternatePath = await page.getByRole('link', { name: 'العربية', exact: true }).getAttribute('href');
    expect(alternatePath).toMatch(/^\/ar\/projects(?:\/[a-z0-9-]+)?$/);
    await page.getByRole('link', { name: 'العربية', exact: true }).click();
    await expect(page).toHaveURL(`${base}${alternatePath}`); await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.goto(`${base}/en#about`);
    await page.getByRole('link', { name: 'العربية', exact: true }).click();
    await expect(page).toHaveURL(`${base}/ar#about`);
  });
  await verify('Hero CTAs reach real public routes and the connected inquiry form', async () => {
    for (const [locale, start, work] of [['en', 'Start a Project', 'Explore My Work'], ['ar', 'لنبدأ مشروعك', 'استكشف أعمالي']]) {
      await page.goto(`${base}/${locale}`);
      await page.locator('.hero-actions').getByRole('link', { name: start, exact: true }).click();
      await expect(page).toHaveURL(`${base}/${locale}/start-a-project`);
      await expect(page.locator('form')).toHaveCount(1);
      await expect(page.locator('.inquiry-page')).toContainText(locale === 'ar' ? 'قاعدة بيانات معزولة' : 'isolated database');
      await page.goto(`${base}/${locale}`);
      await page.getByRole('link', { name: work, exact: true }).click();
      await expect(page).toHaveURL(`${base}/${locale}/projects`);
    }
  });
  await verify('Mobile navigation opens each implemented anchor and scope destination', async () => {
    for (const locale of ['en', 'ar']) {
      for (const suffix of ['#home', '#about', '/projects', '#journey', '#contact']) {
        await page.goto(`${base}/${locale}`);
        await page.locator('.menu-toggle').click();
        await page.locator(`#main-navigation a[href="/${locale}${suffix}"]`).click();
        await expect(page).toHaveURL(`${base}/${locale}${suffix}`);
        await expect(page.locator('#main-navigation')).toBeHidden();
      }
    }
  });
  await verify('Pause replaces rendering with static art; resume creates one canvas', async () => {
    await page.goto(`${base}/en`);
    await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-scene-status', 'live');
    await page.getByRole('button', { name: 'Pause motion' }).click();
    await expect(page.locator('.particle-stage canvas')).toHaveCount(0);
    await expect(page.locator('.static-sculpture')).toBeVisible();
    await page.getByRole('button', { name: 'Enable motion' }).click();
    await expect(page.locator('.particle-stage canvas')).toHaveCount(1);
  });
  await verify('Unmount and remount disposes the scene without duplicate canvases', async () => {
    await page.locator('.hero-actions').getByRole('link', { name: 'Start a Project' }).click();
    await expect(page.locator('canvas')).toHaveCount(0);
    await page.locator('.brand').click();
    await expect(page.locator('.particle-stage canvas')).toHaveCount(1);
  });
  await verify('Viewport changes select the mobile particle budget and offscreen rendering pauses', async () => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-particle-count', '6000');
    await page.setViewportSize({ width: 390, height: 180 });
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-particle-count', '2000');
    await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-rendering', 'paused');
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-rendering', 'active');
  });
  await verify('WebGL context loss selects static artwork', async () => {
    await page.evaluate(() => {
      const canvas = document.querySelector('.particle-stage canvas');
      const gl = canvas.getContext('webgl2');
      const extension = gl.getExtension('WEBGL_lose_context');
      if (!extension) throw new Error('Context-loss extension unavailable');
      extension.loseContext();
    });
    await expect(page.locator('[data-scene-status]')).toHaveAttribute('data-scene-status', 'failed');
    await expect(page.locator('.static-sculpture')).toBeVisible();
    await page.screenshot({ path: `${directory}/context-loss-390.png`, fullPage: true });
  });
  await context.close();

  for (const locale of ['en', 'ar']) {
    await verify(`${locale} reduced motion avoids WebGL and remains navigable`, async () => {
      const reduced = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
      const p = await reduced.newPage();
      const requested = []; p.on('request', request => requested.push(request.url()));
      await p.goto(`${base}/${locale}`, { waitUntil: 'networkidle' });
      await expect(p.locator('canvas')).toHaveCount(0); await expect(p.locator('.static-sculpture')).toBeVisible();
      expect(requested.filter(url => url.includes('engine.client'))).toHaveLength(0);
      await p.screenshot({ path: `${directory}/${locale}-reduced-390.png`, fullPage: true });
      await p.locator('.scroll-cue').click();
      await expect(p.locator('.scene-rail')).toHaveAttribute('data-about-active', 'true');
      await p.screenshot({ path: `${directory}/${locale}-reduced-about-390.png` });
      await reduced.close();
    });
  }
  await verify('Data saver keeps the static composition without downloading WebGL', async () => {
    const saved = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await saved.addInitScript(() => Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true, effectiveType: '4g' } }));
    const p = await saved.newPage();
    const requested = []; p.on('request', request => requested.push(request.url()));
    await p.goto(`${base}/en`, { waitUntil: 'networkidle' });
    await expect(p.locator('[data-scene-status]')).toHaveAttribute('data-scene-status', 'static');
    await expect(p.locator('.static-sculpture')).toBeVisible();
    await expect(p.locator('h1')).toContainText('Moaz');
    expect(requested.filter(url => url.includes('engine.client'))).toHaveLength(0);
    await saved.close();
  });
  await verify('WebGL creation failure preserves readable content and static artwork', async () => {
    const failed = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    await failed.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        return String(type).includes('webgl') ? null : getContext.call(this, type, ...args);
      };
    });
    const p = await failed.newPage(); await p.goto(`${base}/en`);
    await expect(p.locator('[data-scene-status]')).toHaveAttribute('data-scene-status', 'failed');
    await expect(p.locator('h1')).toContainText('Moaz'); await expect(p.locator('.static-sculpture')).toBeVisible();
    await p.screenshot({ path: `${directory}/webgl-unavailable-1440.png` }); await failed.close();
  });
  await verify('JavaScript disabled: SSR text, CTAs and mobile navigation still work', async () => {
    const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const p = await nojs.newPage(); await p.goto(`${base}/ar`);
    await expect(p.locator('h1')).toContainText('معاذ');
    await expect(p.locator('#main-navigation')).toBeVisible();
    await p.locator('.hero-actions .button').click();
    await expect(p).toHaveURL(`${base}/ar/start-a-project`);
    await nojs.close();
  });
} finally {
  await browser.close();
  await writeFile(`${directory}/results.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ directory, checks: report.checks, layoutIssues: report.layouts.filter(l => l.overflow || l.violations.length), errors: report.errors }, null, 2));
  if (report.checks.some(c => c.result === 'fail') || report.layouts.some(l => l.overflow || l.violations.length) || report.errors.length) process.exitCode = 1;
}
