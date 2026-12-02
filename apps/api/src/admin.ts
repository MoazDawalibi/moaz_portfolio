import { Router } from 'express';
import argon2 from 'argon2';
import multer from 'multer';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { ContentKind, Prisma, type PrismaClient } from '@prisma/client';
import { localeSchema, projectWriteSchema, slugSchema, safeUrlSchema, statusSchema, parseContentData } from '@moaz/shared';
import type { Config } from './config.js';
import { cookieOptions, hash, rateLimit, requireAdmin, requireMutationProtection, sessionMiddleware, token, type AuthRequest } from './security.js';
import { checkUpload, getFile, optimizePublic, storeFile } from './media.js';
import { adminExtraRouter, assertContentPublishable, publishedProjectUsage, validContentKey } from './admin-extras.js';

const fileUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1 } });
const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) }).strict();
const contentSchema = z.object({ title: z.string().trim().min(1).max(250), summary: z.string().trim().max(8000).nullable().default(null), body: z.string().trim().max(16000).nullable().default(null), data: z.record(z.string(), z.unknown()).nullable().default(null), sortOrder: z.number().int().min(0).max(100000), seoTitle: z.string().trim().max(180).nullable().default(null), seoDescription: z.string().trim().max(300).nullable().default(null) }).strict();
const rightsSchema = z.object({ source: z.string().trim().min(1).max(1000), scope: z.string().trim().min(1).max(1000), altEn: z.string().trim().min(1).max(500), altAr: z.string().trim().min(1).max(500) }).strict();

export function adminRouter(db: PrismaClient, config: Config) {
  const router = Router();
  router.use(sessionMiddleware(db));
  router.post('/auth/login', async (req, res) => {
    if (req.headers.origin !== config.adminOrigin) { res.status(403).json({ error: 'Invalid origin.' }); return; }
    if (!await rateLimit(db, `${config.rateNamespace}:login:${req.ip}`, 8, 15 * 60 * 1000)) { res.status(429).json({ error: 'Please try again later.' }); return; }
    const data = loginSchema.parse(req.body);
    const user = await db.adminUser.findUnique({ where: { email: data.email.toLowerCase() } });
    const valid = user?.active && await argon2.verify(user.passwordHash, data.password);
    if (!valid || !user) { res.status(401).json({ error: 'Invalid credentials.' }); return; }
    const raw = token(); const csrf = token();
    await db.$transaction(async tx => {
      await tx.adminSession.create({ data: { userId: user.id, tokenHash: hash(raw), csrfHash: hash(csrf), expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000) } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'admin.login', target: user.id } });
    });
    res.cookie('moaz_admin', raw, cookieOptions(config)).json({ user: { id: user.id, email: user.email }, csrf });
  });
  router.use(requireAdmin);
  router.get('/auth/me', async (req: AuthRequest, res) => {
    const csrf = token();
    await db.adminSession.update({ where: { id: req.sessionId! }, data: { csrfHash: hash(csrf) } });
    res.json({ user: { id: req.admin!.id, email: req.admin!.email }, csrf });
  });
  router.use(requireMutationProtection(db, config));
  router.use(adminExtraRouter(db, config));
  router.post('/auth/logout', async (req: AuthRequest, res) => {
    await db.adminSession.update({ where: { id: req.sessionId! }, data: { revokedAt: new Date() } });
    res.clearCookie('moaz_admin', cookieOptions(config)).sendStatus(204);
  });
  router.get('/content', async (req, res) => {
    const kind = req.query.kind ? z.nativeEnum(ContentKind).parse(req.query.kind) : undefined;
    const items = await db.contentItem.findMany({ where: kind ? { kind } : undefined, include: { revisions: true }, orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }] });
    res.json({ items });
  });
  router.get('/overview', async (_req, res) => {
    const [publishedProjects, draftProjects, inquiries, newInquiries, reviewInquiries, recentActivity] = await Promise.all([
      db.project.count({ where: { archived: false, revisions: { some: { state: 'PUBLISHED' } } } }),
      db.project.count({ where: { archived: false, revisions: { some: { state: 'DRAFT' }, none: { state: 'PUBLISHED' } } } }),
      db.projectInquiry.count(), db.projectInquiry.count({ where: { status: 'NEW' } }),
      db.projectInquiry.count({ where: { status: 'UNDER_REVIEW' } }),
      db.auditLog.findMany({ select: { action: true, target: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 20 }),
    ]);
    res.json({ publishedProjects, draftProjects, inquiries, newInquiries, reviewInquiries, recentActivity });
  });
  router.put('/content/:kind/:key/draft/:locale', async (req: AuthRequest, res) => {
    const kind = z.nativeEnum(ContentKind).parse(req.params.kind); const key = slugSchema.parse(req.params.key); const locale = localeSchema.parse(req.params.locale);
    if (!validContentKey(kind, key)) { res.status(422).json({ error: 'Invalid content slot.' }); return; }
    const data = contentSchema.parse(req.body);
    const parsedData = parseContentData(kind, data.data);
    const item = await db.$transaction(async tx => {
      const current = await tx.contentItem.upsert({ where: { kind_key: { kind, key } }, create: { kind, key }, update: {} });
      const json = parsedData === null ? Prisma.JsonNull : parsedData as Prisma.InputJsonValue;
      await tx.contentRevision.upsert({ where: { itemId_locale_state: { itemId: current.id, locale, state: 'DRAFT' } }, create: { itemId: current.id, locale, state: 'DRAFT', sortOrder: data.sortOrder, title: data.title, summary: data.summary, body: data.body, data: json, seoTitle: data.seoTitle, seoDescription: data.seoDescription }, update: { sortOrder: data.sortOrder, title: data.title, summary: data.summary, body: data.body, data: json, seoTitle: data.seoTitle, seoDescription: data.seoDescription } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'content.draft', target: current.id } });
      return current;
    });
    res.json({ id: item.id });
  });
  router.post('/content/:kind/:key/publish/:locale', async (req: AuthRequest, res) => {
    const kind = z.nativeEnum(ContentKind).parse(req.params.kind); const key = slugSchema.parse(req.params.key); const locale = localeSchema.parse(req.params.locale);
    const item = await db.contentItem.findUnique({ where: { kind_key: { kind, key } }, include: { revisions: { where: { locale, state: 'DRAFT' } } } });
    const draft = item?.revisions[0];
    if (!item || !draft) { res.sendStatus(404); return; }
    const publishIssue = await assertContentPublishable(db, kind, locale, draft.data);
    if (publishIssue) { res.status(409).json({ error: publishIssue }); return; }
    if (kind === 'SETTINGS' && draft.data && typeof draft.data === 'object' && !Array.isArray(draft.data) && draft.data.notificationsEnabled === true) { res.status(409).json({ error: 'Notification delivery is not configured.' }); return; }
    await db.$transaction(async tx => {
      await tx.contentRevision.upsert({ where: { itemId_locale_state: { itemId: item.id, locale, state: 'PUBLISHED' } }, create: { itemId: item.id, locale, state: 'PUBLISHED', sortOrder: draft.sortOrder, title: draft.title, summary: draft.summary, body: draft.body, data: draft.data ?? undefined, seoTitle: draft.seoTitle, seoDescription: draft.seoDescription, publishedAt: new Date() }, update: { sortOrder: draft.sortOrder, title: draft.title, summary: draft.summary, body: draft.body, data: draft.data ?? undefined, seoTitle: draft.seoTitle, seoDescription: draft.seoDescription, publishedAt: new Date() } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'content.publish', target: item.id } });
    });
    res.sendStatus(204);
  });
  router.post('/content/:kind/:key/unpublish/:locale', async (req: AuthRequest, res) => {
    const kind = z.nativeEnum(ContentKind).parse(req.params.kind); const key = slugSchema.parse(req.params.key); const locale = localeSchema.parse(req.params.locale);
    const item = await db.contentItem.findUnique({ where: { kind_key: { kind, key } } });
    if (!item) { res.sendStatus(404); return; }
    await db.$transaction(async tx => {
      await tx.contentRevision.deleteMany({ where: { itemId: item.id, locale, state: 'PUBLISHED' } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'content.unpublish', target: item.id } });
    });
    res.sendStatus(204);
  });
  router.get('/projects', async (_req, res) => {
    res.json({ projects: await db.project.findMany({ include: { revisions: { include: { technologies: { include: { technology: true } }, media: true } } }, orderBy: { createdAt: 'desc' } }) });
  });
  router.post('/projects', async (req: AuthRequest, res) => {
    const data = projectWriteSchema.parse(req.body);
    const project = await db.$transaction(async tx => {
      const created = await tx.project.create({ data: { revisions: { create: data.translations.map(item => ({ ...item, category: data.category, featured: data.featured, sortOrder: data.sortOrder, state: 'DRAFT' as const, technologies: { create: data.technologies.map(name => ({ technology: { connectOrCreate: { where: { name }, create: { name } } } })) }, media: { create: data.mediaIds.map((mediaId, sortOrder) => ({ mediaId, sortOrder })) } })) } } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'project.create', target: created.id } });
      return created;
    });
    res.status(201).json({ id: project.id });
  });
  router.put('/projects/:id/draft/:locale', async (req: AuthRequest, res) => {
    const id = z.string().uuid().parse(req.params.id); const locale = localeSchema.parse(req.params.locale);
    const data = projectWriteSchema.parse(req.body);
    const translation = data.translations.find(item => item.locale === locale);
    if (!translation) { res.status(422).json({ error: 'Missing locale translation.' }); return; }
    const project = await db.project.findUnique({ where: { id } });
    if (!project) { res.sendStatus(404); return; }
    await db.$transaction(async tx => {
      const existing = await tx.projectRevision.findUnique({ where: { projectId_locale_state: { projectId: id, locale, state: 'DRAFT' } } });
      const fields = { ...translation, category: data.category, featured: data.featured, sortOrder: data.sortOrder };
      const revision = existing ? await tx.projectRevision.update({ where: { id: existing.id }, data: fields }) : await tx.projectRevision.create({ data: { projectId: id, state: 'DRAFT', ...fields } });
      await tx.projectTechnology.deleteMany({ where: { revisionId: revision.id } });
      for (const name of data.technologies) {
        const technology = await tx.technology.upsert({ where: { name }, create: { name }, update: {} });
        await tx.projectTechnology.create({ data: { revisionId: revision.id, technologyId: technology.id } });
      }
      await tx.projectMedia.deleteMany({ where: { revisionId: revision.id } });
      for (const [sortOrder, mediaId] of data.mediaIds.entries()) await tx.projectMedia.create({ data: { revisionId: revision.id, mediaId, sortOrder } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'project.draft', target: id } });
    });
    res.sendStatus(204);
  });
  router.post('/projects/:id/publish/:locale', async (req: AuthRequest, res) => {
    const id = z.string().uuid().parse(req.params.id); const locale = localeSchema.parse(req.params.locale);
    const draft = await db.projectRevision.findUnique({ where: { projectId_locale_state: { projectId: id, locale, state: 'DRAFT' } }, include: { project: true, media: { include: { media: true } }, technologies: true } });
    if (!draft) { res.sendStatus(404); return; }
    if (draft.project.archived) { res.status(409).json({ error: 'Restore the project before publishing.' }); return; }
    if (draft.media.some(item => item.media.state !== 'PUBLISHED' || !(locale === 'en' ? item.media.altEn : item.media.altAr))) { res.status(409).json({ error: 'Media requires publication rights and localized alt text.' }); return; }
    await db.$transaction(async tx => {
      const previous = await tx.projectRevision.findUnique({ where: { projectId_locale_state: { projectId: id, locale, state: 'PUBLISHED' } } });
      if (previous) await tx.projectRevision.delete({ where: { id: previous.id } });
      await tx.projectRevision.create({ data: { projectId: id, locale, state: 'PUBLISHED', slug: draft.slug, title: draft.title, summary: draft.summary, overview: draft.overview, value: draft.value, attribution: draft.attribution, challenge: draft.challenge, solution: draft.solution, outcome: draft.outcome, externalUrl: draft.externalUrl, videoUrl: draft.videoUrl, category: draft.category, featured: draft.featured, sortOrder: draft.sortOrder, seoTitle: draft.seoTitle, seoDescription: draft.seoDescription, publishedAt: new Date(), technologies: { create: draft.technologies.map(item => ({ technologyId: item.technologyId })) }, media: { create: draft.media.map(item => ({ mediaId: item.mediaId, sortOrder: item.sortOrder })) } } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'project.publish', target: id } });
    });
    res.sendStatus(204);
  });
  router.post('/projects/:id/unpublish/:locale', async (req: AuthRequest, res) => {
    const id = z.string().uuid().parse(req.params.id); const locale = localeSchema.parse(req.params.locale);
    if ((await publishedProjectUsage(db, id, locale)).length) { res.status(409).json({ error: 'Remove this project from published content before unpublishing.' }); return; }
    await db.$transaction(async tx => {
      await tx.projectRevision.deleteMany({ where: { projectId: id, locale, state: 'PUBLISHED' } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'project.unpublish', target: id } });
    });
    res.sendStatus(204);
  });
  router.post('/media', fileUpload.single('file'), async (req: AuthRequest, res) => {
    if (!req.file) { res.status(422).json({ error: 'File required.' }); return; }
    const checked = checkUpload(req.file.buffer, req.file.originalname, 'public');
    const optimized = await optimizePublic(checked);
    const storageKey = await storeFile(config, optimized, 'public');
    try {
      const asset = await db.$transaction(async tx => {
        const created = await tx.mediaAsset.create({ data: { state: 'READY', storageKey, originalName: checked.originalName, mimeType: optimized.mimeType, byteSize: optimized.bytes.length, sha256: optimized.sha256 } });
        await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'media.upload', target: created.id } });
        return created;
      });
      res.status(201).json({ id: asset.id });
    } catch (error) { await unlink(join(config.publicRoot, storageKey)).catch(() => undefined); throw error; }
  });
  router.post('/resume/:locale/document', fileUpload.single('file'), async (req: AuthRequest, res) => {
    const locale = localeSchema.parse(req.params.locale);
    if (!req.file) { res.status(422).json({ error: 'PDF required.' }); return; }
    const rights = z.object({ source: z.string().trim().min(1).max(1000), scope: z.string().trim().min(1).max(1000) }).parse(req.body);
    const checked = checkUpload(req.file.buffer, req.file.originalname, 'private');
    if (checked.mimeType !== 'application/pdf') { res.status(422).json({ error: 'PDF required.' }); return; }
    const storageKey = await storeFile(config, checked, 'public');
    try {
      const asset = await db.$transaction(async tx => {
        const created = await tx.mediaAsset.create({ data: { state: 'PUBLISHED', storageKey, originalName: checked.originalName, mimeType: checked.mimeType, byteSize: checked.bytes.length, sha256: checked.sha256, rightsSource: rights.source, rightsScope: rights.scope, publishedAt: new Date() } });
        await tx.resumeDocument.upsert({ where: { locale_state: { locale, state: 'PUBLISHED' } }, create: { locale, state: 'PUBLISHED', mediaId: created.id }, update: { mediaId: created.id } });
        await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'resume.document.publish', target: created.id } });
        return created;
      });
      res.status(201).json({ id: asset.id, url: `/v1/public/media/${asset.id}` });
    } catch (error) { await unlink(join(config.publicRoot, storageKey)).catch(() => undefined); throw error; }
  });
  router.get('/media', async (_req, res) => { res.json({ media: await db.mediaAsset.findMany({ orderBy: { createdAt: 'desc' } }) }); });
  router.post('/media/:id/publish', async (req: AuthRequest, res) => {
    const id = z.string().uuid().parse(req.params.id); const rights = rightsSchema.parse(req.body);
    const asset = await db.mediaAsset.findUnique({ where: { id } });
    if (!asset) { res.sendStatus(404); return; }
    if (asset.state !== 'READY') { res.status(409).json({ error: 'Published media is immutable.' }); return; }
    await db.$transaction(async tx => {
      await tx.mediaAsset.update({ where: { id }, data: { state: 'PUBLISHED', rightsSource: rights.source, rightsScope: rights.scope, altEn: rights.altEn, altAr: rights.altAr, publishedAt: new Date() } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'media.publish', target: id } });
    });
    res.sendStatus(204);
  });
  router.get('/inquiries', async (req, res) => {
    const status = req.query.status ? statusSchema.parse(req.query.status) : undefined;
    const inquiries = await db.projectInquiry.findMany({ where: status ? { status } : undefined, select: { id: true, reference: true, fullName: true, email: true, title: true, status: true, createdAt: true, updatedAt: true }, orderBy: { createdAt: 'desc' }, take: 100 });
    res.json({ inquiries });
  });
  router.get('/inquiries.csv', async (_req, res) => {
    const inquiries = await db.projectInquiry.findMany({ select: { reference: true, createdAt: true, status: true, fullName: true, email: true, company: true, title: true }, orderBy: { createdAt: 'desc' }, take: 10000 });
    const safeCell = (value: string) => {
      const escaped = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return `"${escaped.replaceAll('"', '""')}"`;
    };
    const rows = [['Reference', 'Created', 'Status', 'Name', 'Email', 'Company', 'Title'].join(',')];
    for (const item of inquiries) rows.push([item.reference, item.createdAt.toISOString(), item.status, item.fullName, item.email, item.company ?? '', item.title].map(safeCell).join(','));
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="inquiries.csv"', 'Cache-Control': 'no-store' }).send('\uFEFF' + rows.join('\r\n'));
  });
  router.get('/inquiries/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id); const inquiry = await db.projectInquiry.findUnique({ where: { id }, include: { attachments: true, notes: true, history: true } });
    if (!inquiry) { res.sendStatus(404); return; }
    res.json({ inquiry: { ...inquiry, idempotencyKey: undefined, payloadHash: undefined, attachments: inquiry.attachments.map(({ storageKey: _key, ...item }) => item) } });
  });
  router.post('/inquiries/:id/status', async (req: AuthRequest, res) => {
    const id = z.string().uuid().parse(req.params.id); const status = statusSchema.parse(req.body.status);
    const inquiry = await db.projectInquiry.findUnique({ where: { id }, select: { status: true } });
    if (!inquiry) { res.sendStatus(404); return; }
    const changed = await db.$transaction(async tx => {
      const update = await tx.projectInquiry.updateMany({ where: { id, status: inquiry.status }, data: { status } });
      if (!update.count) return false;
      await tx.inquiryStatusHistory.create({ data: { inquiryId: id, actorId: req.admin!.id, from: inquiry.status, to: status } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'inquiry.status', target: id } });
      return true;
    });
    if (!changed) { res.status(409).json({ error: 'Inquiry status changed; reload before retrying.' }); return; }
    res.sendStatus(204);
  });
  router.post('/inquiries/:id/notes', async (req: AuthRequest, res) => {
    const id = z.string().uuid().parse(req.params.id); const body = z.string().trim().min(1).max(5000).parse(req.body.body);
    const note = await db.$transaction(async tx => {
      const created = await tx.inquiryNote.create({ data: { inquiryId: id, authorId: req.admin!.id, body } });
      await tx.auditLog.create({ data: { actorId: req.admin!.id, action: 'inquiry.note', target: id } });
      return created;
    });
    res.status(201).json({ id: note.id });
  });
  router.get('/attachments/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id); const attachment = await db.inquiryAttachment.findUnique({ where: { id } });
    if (!attachment) { res.sendStatus(404); return; }
    const bytes = await getFile(config, attachment.storageKey, 'private');
    res.set({ 'Content-Type': attachment.mimeType, 'Content-Disposition': `attachment; filename="${attachment.id}"`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }).send(bytes);
  });
  router.put('/social/:id', async (req: AuthRequest, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const input = z.object({ label: z.string().trim().min(1).max(100), url: safeUrlSchema, sortOrder: z.number().int().min(0), published: z.boolean() }).strict().parse(req.body);
    const result = await db.socialLink.upsert({ where: { id }, create: { id, ...input }, update: input });
    await db.auditLog.create({ data: { actorId: req.admin!.id, action: 'social.upsert', target: id } });
    res.json({ id: result.id });
  });
  return router;
}
