import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID, randomBytes } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import sharp from 'sharp';
import { createApp } from '../src/app.js';
import { createInquiry } from '../src/inquiries.js';
import { loadConfig, type Config } from '../src/config.js';

function smallPdf() {
  const parts = ['%PDF-1.4\n']; const offsets = [0];
  for (const body of [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Contents 4 0 R >>',
    '<< /Length 0 >>\nstream\n\nendstream',
  ]) { offsets.push(Buffer.byteLength(parts.join(''))); parts.push(`${offsets.length - 1} 0 obj\n${body}\nendobj\n`); }
  const xref = Buffer.byteLength(parts.join(''));
  parts.push('xref\n0 5\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) parts.push(`${String(offset).padStart(10, '0')} 00000 n \n`);
  parts.push(`trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.from(parts.join(''));
}

const databaseUrl = process.env.DATABASE_URL;
const testRoot = process.env.API_TEST_MEDIA_ROOT;
test('media configuration rejects excluded browser paths', () => {
  assert.throws(() => loadConfig({ DATABASE_URL: 'postgresql://test:test@127.0.0.1:5432/test', PRIVATE_MEDIA_ROOT: 'C:/Projects/Personal/moaz_portfolio/browser-profiles/private', PUBLIC_MEDIA_ROOT: 'C:/safe/public', ADMIN_ORIGIN: 'http://127.0.0.1:5174', PUBLIC_ORIGIN: 'http://127.0.0.1:5173' }), /excluded/);
});
test('isolated PostgreSQL API workflows', async () => {
  assert(databaseUrl && testRoot, 'Set DATABASE_URL and API_TEST_MEDIA_ROOT to a newly named isolated test target.');
  const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  const config: Config = { databaseUrl: databaseUrl!, port: 0, host: '127.0.0.1', production: false,
    privateRoot: join(testRoot!, 'private'), publicRoot: join(testRoot!, 'public'),
    adminOrigin: 'http://127.0.0.1:5174', publicOrigin: 'http://127.0.0.1:5173', rateNamespace: randomUUID() };
  await mkdir(testRoot!, { recursive: true });
  const server = createApp(db, config).listen(0, '127.0.0.1');
  await new Promise<void>(resolve => server.once('listening', resolve));
  const address = server.address(); assert(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}`;
  const request = (path: string, init?: RequestInit) => fetch(base + path, init);
  try {
    assert.equal((await request('/health/ready')).status, 200);
    assert.equal((await request('/v1/public/en/projects')).status, 200);
    assert.equal((await request('/v1/public/fr/projects')).status, 404);
    assert.equal((await request('/v1/admin/projects')).status, 401);
    assert.equal((await request('/v1/admin/projects', { method: 'OPTIONS', headers: { origin: config.publicOrigin } })).status, 403);
    const password = randomBytes(24).toString('base64url');
    const user = await db.adminUser.create({ data: { email: `${randomUUID()}@example.test`, passwordHash: await argon2.hash(password, { type: argon2.argon2id }) } });
    const login = await request('/v1/admin/auth/login', { method: 'POST', headers: { 'content-type': 'application/json', origin: config.adminOrigin }, body: JSON.stringify({ email: user.email, password }) });
    assert.equal(login.status, 200);
    const { csrf } = await login.json() as { csrf: string };
    const cookie = login.headers.get('set-cookie')?.split(';')[0]; assert(cookie?.startsWith('moaz_admin='));
    assert.match(login.headers.get('set-cookie') ?? '', /HttpOnly/i);
    const adminHeaders = { origin: config.adminOrigin, cookie, 'x-csrf-token': csrf };
    const jsonHeaders = { ...adminHeaders, 'content-type': 'application/json' };
    assert.equal((await request('/v1/admin/projects/example', { method: 'OPTIONS', headers: { origin: config.adminOrigin, 'access-control-request-method': 'DELETE' } })).headers.get('access-control-allow-methods')?.includes('DELETE'), true);
    const blocked = await request('/v1/admin/content/HOMEPAGE/hero/draft/en', { method: 'PUT', headers: { ...jsonHeaders, 'x-csrf-token': 'wrong' }, body: '{}' });
    assert.equal(blocked.status, 403);
    const title = `Phase 3 ${randomUUID()}`;
    const draft = await request('/v1/admin/content/HOMEPAGE/hero/draft/en', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify({ title, summary: null, body: null, data: null, sortOrder: 0, seoTitle: null, seoDescription: null }) });
    assert.equal(draft.status, 200);
    const homeBefore = await (await request('/v1/public/en/home')).json() as { content: { title: string }[] };
    assert(!homeBefore.content.some(item => item.title === title));
    assert.equal((await request('/v1/admin/content/HOMEPAGE/hero/publish/en', { method: 'POST', headers: adminHeaders })).status, 204);
    const homeAfter = await (await request('/v1/public/en/home')).json() as { content: { title: string }[] };
    assert(homeAfter.content.some(item => item.title === title));
    assert.equal((await request('/v1/admin/content/HOMEPAGE/hero/draft/en', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify({ title: 'Unpublished replacement', summary: null, body: null, data: null, sortOrder: 99, seoTitle: null, seoDescription: null }) })).status, 200);
    const homeAfterEdit = await (await request('/v1/public/en/home')).json() as { content: { title: string }[] };
    assert(homeAfterEdit.content.some(item => item.title === title));
    assert(!homeAfterEdit.content.some(item => item.title === 'Unpublished replacement'));
    const slug = `phase-3-${randomUUID()}`;
    const projectBody = { category: 'platform', featured: true, sortOrder: 1, technologies: ['TypeScript'], mediaIds: [], translations: [{ locale: 'en', slug, title: 'Phase 3 project', summary: 'Test summary', overview: 'Test overview', value: 'Test value', attribution: 'Test attribution', challenge: '', solution: '', outcome: '', seoTitle: '', seoDescription: '' }] };
    const projectCreated = await request('/v1/admin/projects', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(projectBody) });
    assert.equal(projectCreated.status, 201);
    const { id: projectId } = await projectCreated.json() as { id: string };
    assert.equal((await request(`/v1/public/en/projects/${slug}`)).status, 404);
    assert.equal((await request(`/v1/admin/projects/${projectId}/publish/en`, { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await request(`/v1/public/en/projects/${slug}`)).status, 200);
    assert.equal((await request(`/v1/public/ar/projects/${slug}`)).status, 404);
    const overview = await (await request('/v1/admin/overview', { headers: adminHeaders })).json() as { publishedProjects: number };
    assert(overview.publishedProjects >= 1);
    const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#202020' } }).png().toBuffer();
    const imageForm = new FormData(); imageForm.set('file', new Blob([png], { type: 'image/png' }), 'sample.png');
    const mediaResponse = await request('/v1/admin/media', { method: 'POST', headers: adminHeaders, body: imageForm });
    assert.equal(mediaResponse.status, 201);
    const { id: mediaId } = await mediaResponse.json() as { id: string };
    assert.equal((await request(`/v1/public/media/${mediaId}`)).status, 404);
    assert.equal((await request(`/v1/admin/media/${mediaId}/preview`)).status, 401);
    assert.equal((await request(`/v1/admin/media/${mediaId}/preview`, { headers: adminHeaders })).headers.get('content-type'), 'image/webp');
    const profileBody = { title: 'Test profile', summary: null, body: null, data: { mediaId }, sortOrder: 0, seoTitle: null, seoDescription: null };
    assert.equal((await request('/v1/admin/content/PROFILE/main/draft/en', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(profileBody) })).status, 200);
    assert.equal((await request('/v1/admin/content/PROFILE/main/publish/en', { method: 'POST', headers: adminHeaders })).status, 409);
    assert.equal((await request('/v1/admin/content/HOMEPAGE/random/draft/en', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(profileBody) })).status, 422);
    assert.equal((await request('/v1/admin/content/PROFILE/main/draft/en', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify({ ...profileBody, data: { unsafe: '<script>' } }) })).status, 422);
    const newDraft = await request(`/v1/admin/projects/${projectId}/draft/en`, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify({ ...projectBody, mediaIds: [mediaId] }) });
    assert.equal(newDraft.status, 204);
    assert.equal((await request(`/v1/admin/projects/${projectId}/publish/en`, { method: 'POST', headers: adminHeaders })).status, 409);
    const rights = await request(`/v1/admin/media/${mediaId}/publish`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ source: 'Test image generated in isolated suite', scope: 'Test only', altEn: 'Test square', altAr: 'مربع تجريبي' }) });
    assert.equal(rights.status, 204);
    assert.equal((await request('/v1/admin/content/PROFILE/main/publish/en', { method: 'POST', headers: adminHeaders })).status, 204);
    const usage = await (await request(`/v1/admin/media/${mediaId}/usage`, { headers: adminHeaders })).json() as { total: number };
    assert(usage.total >= 2);
    assert.equal((await request(`/v1/admin/media/${mediaId}`, { method: 'DELETE', headers: { ...adminHeaders, 'x-confirm-media-id': mediaId } })).status, 409);
    assert.equal((await request(`/v1/admin/projects/${projectId}/publish/en`, { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await request(`/v1/public/media/${mediaId}`)).headers.get('content-type'), 'image/webp');
    const withMedia = await (await request(`/v1/public/en/projects/${slug}`)).json() as { project: { media: { id: string }[] } };
    assert.equal(withMedia.project.media[0]?.id, mediaId);
    const summaryBody = { title: 'Test professional summary', summary: null, body: 'Isolated test summary.', data: { visible: true }, sortOrder: 0, seoTitle: null, seoDescription: null };
    assert.equal((await request('/v1/admin/content/RESUME_SUMMARY/summary/draft/en', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(summaryBody) })).status, 200);
    assert.equal((await request('/v1/admin/content/RESUME_SUMMARY/summary/publish/en', { method: 'POST', headers: adminHeaders })).status, 204);
    const resumeItemKey = `test-${randomUUID()}`;
    const resumeProject = { ...summaryBody, title: 'Referenced test project', data: { visible: true, projectId } };
    assert.equal((await request(`/v1/admin/content/RESUME_PROJECT/${resumeItemKey}/draft/en`, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(resumeProject) })).status, 200);
    assert.equal((await request(`/v1/admin/content/RESUME_PROJECT/${resumeItemKey}/publish/en`, { method: 'POST', headers: adminHeaders })).status, 204);
    const resume = await (await request('/v1/public/en/resume')).json() as { items: { kind: string; title: string }[] };
    assert(resume.items.some(item => item.kind === 'RESUME_SUMMARY' && item.title === summaryBody.title));
    assert(resume.items.some(item => item.kind === 'RESUME_PROJECT' && item.title === resumeProject.title));
    assert.equal((await request(`/v1/admin/projects/${projectId}/archive`, { method: 'POST', headers: adminHeaders })).status, 409);
    assert.equal((await request(`/v1/admin/projects/${projectId}/unpublish/en`, { method: 'POST', headers: adminHeaders })).status, 409);
    assert.equal((await request(`/v1/admin/content/RESUME_PROJECT/${resumeItemKey}/unpublish/en`, { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await request(`/v1/admin/projects/${projectId}/archive`, { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await request(`/v1/public/en/projects/${slug}`)).status, 404);
    assert.equal((await request(`/v1/admin/projects/${projectId}/restore`, { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await request(`/v1/public/en/projects/${slug}`)).status, 200);
    const settingsDraft = { ...summaryBody, title: 'Test settings', data: { notificationsEnabled: true } };
    assert.equal((await request('/v1/admin/content/SETTINGS/site/draft/en', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(settingsDraft) })).status, 200);
    assert.equal((await request('/v1/admin/content/SETTINGS/site/publish/en', { method: 'POST', headers: adminHeaders })).status, 409);
    const pdfForm = new FormData(); pdfForm.set('file', new Blob([smallPdf()], { type: 'application/pdf' }), 'resume.pdf'); pdfForm.set('source', 'Generated test PDF'); pdfForm.set('scope', 'Test only');
    const pdfResponse = await request('/v1/admin/resume/en/document', { method: 'POST', headers: adminHeaders, body: pdfForm });
    assert.equal(pdfResponse.status, 201);
    const { url: pdfUrl } = await pdfResponse.json() as { url: string };
    assert.match((await request(pdfUrl)).headers.get('content-disposition') ?? '', /attachment/);
    const invalidMedia = new FormData(); invalidMedia.set('file', new Blob(['not an image'], { type: 'image/png' }), 'fake.png');
    assert.equal((await request('/v1/admin/media', { method: 'POST', headers: adminHeaders, body: invalidMedia })).status, 422);
    const inquiryPayload = { locale: 'en', fullName: 'Test Contact', company: '', email: 'contact@example.test', phone: '', contactMethod: 'email', category: 'Website', title: '=Test website', description: 'A sufficiently detailed project description.', objective: 'Discuss a website', reference: '', services: ['Frontend'], budget: 'flexible', timeline: 'later', requirements: '', consent: true, website: '' };
    const key = randomUUID();
    const form = new FormData(); form.set('payload', JSON.stringify(inquiryPayload)); form.set('attachment', new Blob([png], { type: 'image/png' }), 'brief.png');
    const inquiry = await request('/v1/public/inquiries', { method: 'POST', headers: { 'idempotency-key': key, origin: config.publicOrigin }, body: form });
    assert.equal(inquiry.status, 201);
    const receipt = await inquiry.json() as { reference: string }; assert.match(receipt.reference, /^MD-/);
    const repeated = await request('/v1/public/inquiries', { method: 'POST', headers: { 'idempotency-key': key, origin: config.publicOrigin }, body: form });
    assert.equal(repeated.status, 200); assert.equal((await repeated.json() as { reference: string }).reference, receipt.reference);
    const reordered = new FormData(); reordered.set('payload', JSON.stringify(Object.fromEntries(Object.entries(inquiryPayload).reverse()))); reordered.set('attachment', new Blob([png], { type: 'image/png' }), 'brief.png');
    const reorderedRetry = await request('/v1/public/inquiries', { method: 'POST', headers: { 'idempotency-key': key, origin: config.publicOrigin }, body: reordered });
    assert.equal(reorderedRetry.status, 200);
    const changed = await request('/v1/public/inquiries', { method: 'POST', headers: { 'content-type': 'application/json', 'idempotency-key': key }, body: JSON.stringify({ ...inquiryPayload, title: 'Changed' }) });
    assert.equal(changed.status, 409);
    const invalid = await request('/v1/public/inquiries', { method: 'POST', headers: { 'content-type': 'application/json', 'idempotency-key': randomUUID() }, body: JSON.stringify({ ...inquiryPayload, consent: false }) });
    assert.equal(invalid.status, 422);
    const stored = await db.projectInquiry.findUnique({ where: { idempotencyKey: key }, include: { attachments: true, history: true } });
    assert.equal(stored?.history.length, 1); assert.equal(stored?.attachments.length, 1);
    const attachmentId = stored!.attachments[0]!.id;
    assert.equal((await request(`/v1/admin/attachments/${attachmentId}`)).status, 401);
    assert.equal((await request(`/v1/public/media/${attachmentId}`)).status, 404);
    assert.equal((await request(`/v1/admin/attachments/${attachmentId}`, { headers: adminHeaders })).status, 200);
    assert.equal((await request(`/v1/admin/inquiries/${stored!.id}/status`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ status: 'UNDER_REVIEW' }) })).status, 204);
    assert.equal((await db.inquiryStatusHistory.count({ where: { inquiryId: stored!.id } })), 2);
    assert.equal((await request(`/v1/admin/inquiries/${stored!.id}/notes`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ body: 'Test note' }) })).status, 201);
    const searched = await (await request(`/v1/admin/inquiries/search?q=${encodeURIComponent(receipt.reference)}&sort=updated`, { headers: adminHeaders })).json() as { total: number; inquiries: { id: string }[] };
    assert.equal(searched.total, 1); assert.equal(searched.inquiries[0]?.id, stored!.id);
    assert.equal((await request(`/v1/admin/inquiries/${stored!.id}`, { method: 'DELETE', headers: adminHeaders })).status, 409);
    assert.equal((await request(`/v1/admin/inquiries/${stored!.id}/archive`, { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await db.inquiryStatusHistory.count({ where: { inquiryId: stored!.id } })), 3);
    const csv = await (await request('/v1/admin/inquiries.csv', { headers: adminHeaders })).text();
    assert(csv.includes("'=" + inquiryPayload.title.slice(1)));
    const socialId = randomUUID();
    assert.equal((await request(`/v1/admin/social/${socialId}`, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify({ label: 'Test', url: 'https://example.test', sortOrder: 1, published: true }) })).status, 200);
    const settings = await (await request('/v1/public/settings')).json() as { links: { label: string }[] };
    assert(settings.links.some(item => item.label === 'Test'));
    assert.equal((await request(`/v1/admin/projects/${projectId}/unpublish/en`, { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await request(`/v1/public/en/projects/${slug}`)).status, 404);
    assert.equal((await request(`/v1/admin/projects/${projectId}`, { method: 'DELETE', headers: adminHeaders })).status, 409);
    assert.equal((await request(`/v1/admin/projects/${projectId}`, { method: 'DELETE', headers: { ...adminHeaders, 'x-confirm-project-id': projectId } })).status, 204);
    assert.equal((await request('/v1/admin/content/HOMEPAGE/hero/unpublish/en', { method: 'POST', headers: adminHeaders })).status, 204);
    const homeUnpublished = await (await request('/v1/public/en/home')).json() as { content: { title: string }[] };
    assert(!homeUnpublished.content.some(item => item.title === title));
    assert.equal((await request('/v1/admin/auth/logout', { method: 'POST', headers: adminHeaders })).status, 204);
    assert.equal((await request('/v1/admin/projects', { headers: { cookie } })).status, 401);
    assert.equal((await request(`/v1/admin/projects/${projectId}/unpublish/en`, { method: 'POST', headers: adminHeaders })).status, 401);
    let lastStatus = 0;
    for (let attempt = 0; attempt < 8; attempt++) {
      const response = await request('/v1/admin/auth/login', { method: 'POST', headers: { 'content-type': 'application/json', origin: config.adminOrigin }, body: JSON.stringify({ email: user.email, password: 'wrong-password' }) });
      lastStatus = response.status;
    }
    assert.equal(lastStatus, 429);
  } finally { await new Promise<void>(resolve => server.close(() => resolve())); await db.$disconnect(); }
});

test('inquiry transaction failure cannot produce a receipt', async () => {
  const fake = {
    projectInquiry: { findUnique: async () => null },
    $transaction: async () => { throw new Error('forced persistence failure'); },
  } as unknown as PrismaClient;
  const payload = { locale: 'en', fullName: 'Test', company: '', email: 'test@example.test', phone: '', contactMethod: 'email', category: 'Website', title: 'Test', description: 'A sufficiently detailed description.', objective: 'Test objective', reference: '', services: ['Frontend'], budget: 'flexible', timeline: 'later', requirements: '', consent: true };
  const config = { privateRoot: 'unused' } as Config;
  await assert.rejects(createInquiry(fake, config, payload, randomUUID()), /forced persistence failure/);
});
