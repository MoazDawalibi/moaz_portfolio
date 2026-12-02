import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import sharp from 'sharp';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createApp } from '../apps/api/src/app.ts';

const databaseUrl = process.env.DATABASE_URL;
const mediaRoot = process.env.API_TEST_MEDIA_ROOT;
assert(/\/moaz_phase5_(utf8|final)_test$/.test(databaseUrl ?? '') && mediaRoot?.includes('phase-5-'), 'Use the exact isolated Phase 5 database and media root.');
const reportRoot = join('evidence', `phase-5-integration-${new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')}`);
await mkdir(reportRoot, { recursive: true });
await mkdir(mediaRoot, { recursive: true });
const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
const config = { databaseUrl, port: 0, host: '127.0.0.1', production: false, privateRoot: join(mediaRoot, 'private'), publicRoot: join(mediaRoot, 'public'), adminOrigin: 'http://127.0.0.1:5174', publicOrigin: 'http://127.0.0.1:5185', rateNamespace: randomUUID() };
let api = createApp(db, config).listen(0, '127.0.0.1');
await new Promise(resolve => api.once('listening', resolve));
const apiPort = api.address().port;
const apiBase = `http://127.0.0.1:${apiPort}`;
const web = spawn(process.execPath, ['server.mjs'], { cwd: join(process.cwd(), 'apps', 'web'), env: { ...process.env, PUBLIC_API_URL: apiBase, PORT: '5185' }, stdio: 'ignore' });
const webBase = 'http://127.0.0.1:5185';
let browser;
const results = [];
async function check(name, run) { await run(); results.push(name); }
async function waitReady() {
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${webBase}/en/projects`)).ok) return; } catch { /* still starting */ }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error('Public web did not start.');
}
function smallPdf() {
  return Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 100 100]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF');
}
try {
  await waitReady();
  const request = (path, init) => fetch(apiBase + path, init);
  const email = `${randomUUID()}@example.test`;
  const password = randomBytes(24).toString('base64url');
  await db.adminUser.create({ data: { email, passwordHash: await argon2.hash(password, { type: argon2.argon2id }) } });
  const login = await request('/v1/admin/auth/login', { method: 'POST', headers: { origin: config.adminOrigin, 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
  assert.equal(login.status, 200);
  const { csrf } = await login.json();
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const headers = { origin: config.adminOrigin, cookie, 'x-csrf-token': csrf };
  const jsonHeaders = { ...headers, 'content-type': 'application/json' };
  const write = async (path, method, body) => request(path, { method, headers: body === undefined ? headers : jsonHeaders, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const draft = (title, body, data = null) => ({ title, summary: null, body, data, sortOrder: 0, seoTitle: null, seoDescription: null });
  await check('Drafts stay private until published in both locales', async () => {
    for (const [locale, label] of [['en', 'Isolated hero EN'], ['ar', 'عنوان تجريبي عربي']]) {
      const title = `${label} ${randomUUID()}`;
      assert.equal((await write(`/v1/admin/content/HOMEPAGE/about/draft/${locale}`, 'PUT', draft(title, `${title} body`))).status, 200);
      const before = await (await fetch(`${webBase}/${locale}`)).text();
      assert(!before.includes(title));
      assert.equal((await write(`/v1/admin/content/HOMEPAGE/about/publish/${locale}`, 'POST')).status, 204);
      const after = await (await fetch(`${webBase}/${locale}`)).text();
      assert(after.includes(title));
    }
  });
  const image = await sharp({ create: { width: 16, height: 16, channels: 3, background: '#778899' } }).png().toBuffer();
  const mediaForm = new FormData(); mediaForm.set('file', new Blob([image], { type: 'image/png' }), 'isolated.png');
  const uploaded = await request('/v1/admin/media', { method: 'POST', headers, body: mediaForm });
  assert.equal(uploaded.status, 201);
  const { id: mediaId } = await uploaded.json();
  await check('Unapproved media is private; approved media is proxied', async () => {
    assert.equal((await fetch(`${webBase}/published-media/${mediaId}`)).status, 404);
    assert.equal((await write(`/v1/admin/media/${mediaId}/publish`, 'POST', { source: 'Generated isolated test image', scope: 'Test only', altEn: 'Test square', altAr: 'مربع تجريبي' })).status, 204);
    const response = await fetch(`${webBase}/published-media/${mediaId}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /image\/webp/);
  });
  const slugEn = `phase5-${randomUUID()}`;
  const slugAr = `phase5-ar-${randomUUID()}`;
  const projectBody = { category: 'platform', featured: true, sortOrder: 1, technologies: ['TypeScript'], mediaIds: [mediaId], translations: [
    { locale: 'en', slug: slugEn, title: 'Isolated project EN', summary: 'Test summary EN', overview: 'Test overview EN', value: 'Test value EN', attribution: 'Test attribution EN', challenge: '', solution: '', outcome: '', seoTitle: '', seoDescription: '' },
    { locale: 'ar', slug: slugAr, title: 'مشروع تجريبي عربي', summary: 'ملخص تجريبي', overview: 'نظرة تجريبية', value: 'قيمة تجريبية', attribution: 'دور تجريبي', challenge: '', solution: '', outcome: '', seoTitle: '', seoDescription: '' },
  ] };
  const created = await write('/v1/admin/projects', 'POST', projectBody);
  assert.equal(created.status, 201);
  const { id: projectId } = await created.json();
  await check('Published project appears in EN and AR server HTML', async () => {
    assert.equal((await fetch(`${webBase}/en/projects/${slugEn}`)).status, 404);
    for (const locale of ['en', 'ar']) assert.equal((await write(`/v1/admin/projects/${projectId}/publish/${locale}`, 'POST')).status, 204);
    for (const [locale, slug, title] of [['en', slugEn, 'Isolated project EN'], ['ar', slugAr, 'مشروع تجريبي عربي']]) {
      const detail = await fetch(`${webBase}/${locale}/projects/${slug}`);
      assert.equal(detail.status, 200);
      assert((await detail.text()).includes(title));
      assert((await (await fetch(`${webBase}/${locale}`)).text()).includes(title));
    }
    assert.equal((await fetch(`${webBase}/fr/projects`)).status, 404);
  });
  await check('Project language switch resolves locale-specific slugs', async () => {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${webBase}/en/projects/${slugEn}`);
    await page.getByRole('link', { name: 'العربية', exact: true }).click();
    await page.waitForURL(`${webBase}/ar/projects/${slugAr}`);
    await context.close();
    await browser.close();
    browser = undefined;
  });
  await check('Published résumé and PDF reach the public site', async () => {
    for (const [locale, title] of [['en', 'Isolated résumé EN'], ['ar', 'سيرة تجريبية عربية']]) {
      assert.equal((await write(`/v1/admin/content/RESUME_SUMMARY/summary/draft/${locale}`, 'PUT', draft(title, `${title} body`, { visible: true }))).status, 200);
      assert.equal((await write(`/v1/admin/content/RESUME_SUMMARY/summary/publish/${locale}`, 'POST')).status, 204);
      const html = await (await fetch(`${webBase}/${locale}/resume`)).text();
      assert(html.includes(title));
    }
    const pdf = new FormData(); pdf.set('file', new Blob([smallPdf()], { type: 'application/pdf' }), 'isolated.pdf'); pdf.set('source', 'Generated isolated test PDF'); pdf.set('scope', 'Test only');
    const upload = await request('/v1/admin/resume/en/document', { method: 'POST', headers, body: pdf });
    assert.equal(upload.status, 201);
    const html = await (await fetch(`${webBase}/en/resume`)).text();
    const path = html.match(/\/published-media\/[0-9a-f-]{36}/)?.[0];
    assert(path);
    assert.match((await fetch(webBase + path)).headers.get('content-disposition'), /attachment/);
  });
  await check('Published settings and social links appear without private notification fields', async () => {
    for (const [locale, text] of [['en', 'Isolated privacy notice EN'], ['ar', 'بيان خصوصية تجريبي']]) {
      assert.equal((await write(`/v1/admin/content/SETTINGS/site/draft/${locale}`, 'PUT', draft('Test settings', null, { privacyText: text, notificationEmail: 'private@example.test' }))).status, 200);
      assert.equal((await write(`/v1/admin/content/SETTINGS/site/publish/${locale}`, 'POST')).status, 204);
      assert((await (await fetch(`${webBase}/${locale}/privacy`)).text()).includes(text));
    }
    const socialId = randomUUID();
    assert.equal((await write(`/v1/admin/social/${socialId}`, 'PUT', { label: 'Test source', url: 'https://example.test', sortOrder: 1, published: true })).status, 200);
    const response = await request('/v1/public/settings');
    const body = await response.text();
    assert(!body.includes('private@example.test'));
    assert((await (await fetch(`${webBase}/en`)).text()).includes('Test source'));
  });
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await check('English and Arabic responsive home review', async () => {
    for (const locale of ['en', 'ar']) for (const width of [1440, 1280, 768, 390, 360]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${webBase}/${locale}`);
      assert.equal(await page.locator('html').getAttribute('dir'), locale === 'ar' ? 'rtl' : 'ltr');
      const featureImage = page.locator('.feature-art img').first();
      await featureImage.scrollIntoViewIfNeeded();
      await featureImage.evaluate(image => image.decode());
      assert.equal(await featureImage.evaluate(image => image.naturalWidth > 0), true);
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: join(reportRoot, `home-${locale}-${width}.png`), fullPage: true });
      const overflow = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, viewport: innerWidth, elements: [...document.querySelectorAll('body *')].filter(element => element.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map(element => `${element.tagName.toLowerCase()}.${element.className}`) }));
      assert(overflow.page <= overflow.viewport + 1, JSON.stringify({ locale, width, overflow }));
      if (width === 390) assert.deepEqual((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations.map(item => item.id), []);
    }
  });
  const fillToReview = async (locale, title) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${webBase}/${locale}/start-a-project`);
    await page.locator('#fullName').fill('Isolated Test Person');
    await page.locator('#email').fill(`${randomUUID()}@example.test`);
    await page.getByRole('button', { name: locale === 'ar' ? 'متابعة' : 'Continue' }).click();
    await page.locator('#category').selectOption('Website');
    await page.locator('#title').fill(title);
    await page.locator('#description').fill('A sufficiently detailed isolated project description for testing.');
    await page.locator('#objective').fill('Verify durable local integration');
    await page.getByRole('button', { name: locale === 'ar' ? 'متابعة' : 'Continue' }).click();
    await page.locator('input[type=checkbox]').first().check();
    await page.locator('#budget').selectOption('flexible');
    await page.locator('#timeline').selectOption('later');
    await page.getByRole('button', { name: locale === 'ar' ? 'متابعة' : 'Continue' }).click();
    await page.locator('#consent').check();
  };
  const submit = async (locale, title) => {
    await fillToReview(locale, title);
    await page.getByRole('button', { name: locale === 'ar' ? 'إرسال الطلب' : 'Send inquiry' }).click();
    await page.getByText(/^MD-/).waitFor();
    return (await page.getByText(/^MD-/).textContent()).trim();
  };
  await check('Public form saves EN and AR inquiries with dashboard visibility', async () => {
    for (const [locale, title] of [['en', 'Isolated inquiry EN'], ['ar', 'طلب تجريبي عربي']]) {
      const reference = await submit(locale, title);
      const stored = await db.projectInquiry.findUnique({ where: { reference }, include: { history: true } });
      assert.equal(stored?.locale, locale);
      assert.equal(stored?.title, title);
      assert.equal(stored?.history.length, 1);
      const search = await request(`/v1/admin/inquiries/search?q=${reference}`, { headers });
      assert.equal(search.status, 200);
      assert.equal((await search.json()).total, 1);
      assert.equal((await write(`/v1/admin/inquiries/${stored.id}/status`, 'POST', { status: 'UNDER_REVIEW' })).status, 204);
      assert.equal((await db.inquiryStatusHistory.count({ where: { inquiryId: stored.id } })), 2);
    }
  });
  await check('Web action rejects cross-origin submission', async () => {
    const response = await fetch(`${webBase}/en/start-a-project`, { method: 'POST', headers: { origin: 'https://other.example.test' }, body: new FormData() });
    assert([400, 403].includes(response.status));
  });
  await check('Unpublishing removes public content', async () => {
    assert.equal((await write(`/v1/admin/projects/${projectId}/unpublish/en`, 'POST')).status, 204);
    assert.equal((await fetch(`${webBase}/en/projects/${slugEn}`)).status, 404);
    assert.equal((await fetch(`${webBase}/ar/projects/${slugAr}`)).status, 200);
    await page.goto(`${webBase}/ar/projects/${slugAr}`);
    await page.getByRole('link', { name: 'English', exact: true }).click();
    await page.waitForURL(`${webBase}/en/projects`);
  });
  await check('Public form recovers from API outage and retries without a false receipt', async () => {
    await fillToReview('en', 'Isolated retry inquiry');
    const before = await db.projectInquiry.count();
    await new Promise(resolve => api.close(resolve));
    await page.getByRole('button', { name: 'Send inquiry' }).click();
    await page.getByText('Connection interrupted. Retry to check whether the request was saved.').waitFor();
    assert.equal(await db.projectInquiry.count(), before);
    api = createApp(db, config).listen(apiPort, '127.0.0.1');
    await new Promise(resolve => api.once('listening', resolve));
    await page.getByRole('button', { name: 'Send inquiry' }).click();
    await page.getByText(/^MD-/).waitFor();
    assert.equal(await db.projectInquiry.count(), before + 1);
  });
  await writeFile(join(reportRoot, 'report.json'), JSON.stringify({ passed: results, screenshots: 10, axeLocales: ['en', 'ar'], database: new URL(databaseUrl).pathname.slice(1), portraitPublished: false, productionDeployment: false }, null, 2));
  console.log(`Phase 5 integration: ${results.length} checks passed; report ${join(reportRoot, 'report.json')}`);
} finally {
  await browser?.close();
  web.kill();
  await new Promise(resolve => api.close(resolve));
  await db.$disconnect();
}
