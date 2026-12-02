import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { localeSchema, slugSchema } from '@moaz/shared';
import type { Config } from './config.js';
import { getFile } from './media.js';
import { rateLimit } from './security.js';
import { createInquiry, InquiryConflict } from './inquiries.js';
import multer from 'multer';
import { z } from 'zod';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 2 } });
const projectInclude = { technologies: { include: { technology: true } }, media: { include: { media: true }, orderBy: { sortOrder: 'asc' as const } } };
function projectView(record: { projectId: string; slug: string; title: string; summary: string; overview: string; value: string; attribution: string; challenge: string | null; solution: string | null; outcome: string | null; externalUrl: string | null; videoUrl: string | null; category: string; featured: boolean; sortOrder: number; technologies: { technology: { name: string } }[]; media: { media: { id: string; state: string; altEn: string | null; altAr: string | null } }[] }, locale: 'en' | 'ar') {
  return {
    id: record.projectId, slug: record.slug, title: record.title, summary: record.summary, overview: record.overview,
    value: record.value, attribution: record.attribution, category: record.category, featured: record.featured,
    sortOrder: record.sortOrder, technologies: record.technologies.map(item => item.technology.name),
    media: record.media.filter(item => item.media.state === 'PUBLISHED').map(item => ({ id: item.media.id, url: `/v1/public/media/${item.media.id}`, alt: locale === 'en' ? item.media.altEn : item.media.altAr })),
    ...(record.challenge ? { challenge: record.challenge } : {}), ...(record.solution ? { solution: record.solution } : {}), ...(record.outcome ? { outcome: record.outcome } : {}),
    ...(record.externalUrl ? { externalUrl: record.externalUrl } : {}), ...(record.videoUrl ? { videoUrl: record.videoUrl } : {}),
  };
}
export function publicRouter(db: PrismaClient, config: Config) {
  const router = Router();
  router.get('/settings', async (_req, res) => {
    const [links, settings] = await Promise.all([
      db.socialLink.findMany({ where: { published: true }, select: { label: true, url: true }, orderBy: { sortOrder: 'asc' } }),
      db.contentRevision.findMany({ where: { state: 'PUBLISHED', item: { kind: 'SETTINGS', archived: false } }, select: { locale: true, title: true, summary: true, body: true, data: true } }),
    ]);
    res.json({ links, settings: settings.map(item => {
      const data = item.data && typeof item.data === 'object' && !Array.isArray(item.data) ? item.data as Record<string, unknown> : {};
      return { locale: item.locale, title: item.title, summary: item.summary, body: item.body, data: {
        siteUrl: data.siteUrl ?? '', contactEmail: data.contactEmail ?? '', contactPhone: data.contactPhone ?? '',
        privacyText: data.privacyText ?? '', defaultLanguage: data.defaultLanguage ?? 'en',
      } };
    }) });
  });
  router.get('/media/:id', async (req, res) => {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) { res.sendStatus(404); return; }
    const media = await db.mediaAsset.findUnique({ where: { id: id.data } });
    if (!media || media.state !== 'PUBLISHED') { res.sendStatus(404); return; }
    const bytes = await getFile(config, media.storageKey, 'public');
    res.set({ 'Content-Type': media.mimeType, 'Content-Length': String(bytes.length), 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', ...(media.mimeType === 'application/pdf' ? { 'Content-Disposition': `attachment; filename="resume-${media.id}.pdf"` } : {}) }).send(bytes);
  });
  router.get('/:locale/home', async (req, res) => {
    const locale = localeSchema.safeParse(req.params.locale);
    if (!locale.success) { res.sendStatus(404); return; }
    const [content, featured] = await Promise.all([
      db.contentRevision.findMany({ where: { locale: locale.data, state: 'PUBLISHED', item: { archived: false } }, include: { item: true }, orderBy: { sortOrder: 'asc' } }),
      db.projectRevision.findMany({ where: { locale: locale.data, state: 'PUBLISHED', featured: true, project: { archived: false } }, include: projectInclude, orderBy: { sortOrder: 'asc' } }),
    ]);
    res.json({ locale: locale.data, content: content.filter(({ data }) => !(data && typeof data === 'object' && !Array.isArray(data) && data.visible === false)).map(({ item, ...revision }) => ({ key: item.key, kind: item.kind, title: revision.title, summary: revision.summary, body: revision.body, data: revision.data })), projects: featured.map(project => projectView(project, locale.data)) });
  });
  router.get('/:locale/projects', async (req, res) => {
    const locale = localeSchema.safeParse(req.params.locale);
    if (!locale.success) { res.sendStatus(404); return; }
    const projects = await db.projectRevision.findMany({ where: { locale: locale.data, state: 'PUBLISHED', project: { archived: false } }, include: projectInclude, orderBy: { sortOrder: 'asc' } });
    res.json({ projects: projects.map(project => projectView(project, locale.data)) });
  });
  router.get('/:locale/projects/:slug', async (req, res) => {
    const locale = localeSchema.safeParse(req.params.locale); const slug = slugSchema.safeParse(req.params.slug);
    if (!locale.success || !slug.success) { res.sendStatus(404); return; }
    const project = await db.projectRevision.findFirst({ where: { locale: locale.data, slug: slug.data, state: 'PUBLISHED', project: { archived: false } }, include: projectInclude });
    if (!project) { res.sendStatus(404); return; }
    res.json({ project: projectView(project, locale.data) });
  });
  router.get('/:locale/resume', async (req, res) => {
    const locale = localeSchema.safeParse(req.params.locale);
    if (!locale.success) { res.sendStatus(404); return; }
    const [items, document] = await Promise.all([
      db.contentRevision.findMany({ where: { locale: locale.data, state: 'PUBLISHED', item: { archived: false, kind: { in: ['RESUME_SUMMARY', 'RESUME_EXPERIENCE', 'RESUME_EDUCATION', 'RESUME_CERTIFICATION', 'RESUME_SKILL', 'RESUME_LANGUAGE', 'RESUME_PROJECT'] } } }, include: { item: true }, orderBy: { sortOrder: 'asc' } }),
      db.resumeDocument.findUnique({ where: { locale_state: { locale: locale.data, state: 'PUBLISHED' } }, include: { media: true } }),
    ]);
    res.json({ items: items.filter(item => !(item.data && typeof item.data === 'object' && !Array.isArray(item.data) && item.data.visible === false)).map(item => ({ id: item.item.id, kind: item.item.kind, title: item.title, summary: item.summary, body: item.body, data: item.data })), pdfUrl: document?.media.state === 'PUBLISHED' ? `/v1/public/media/${document.mediaId}` : null });
  });
  router.post('/inquiries', upload.single('attachment'), async (req, res, next) => {
    try {
      if (!await rateLimit(db, `${config.rateNamespace}:inquiry:${req.ip}`, 8, 60 * 60 * 1000)) { res.status(429).json({ error: 'Please try again later.' }); return; }
      const key = z.string().uuid().parse(req.header('idempotency-key'));
      const raw = req.is('multipart/form-data') ? JSON.parse(z.string().parse(req.body.payload)) as unknown : req.body as unknown;
      const result = await createInquiry(db, config, raw, key, req.file);
      res.status(result.repeated ? 200 : 201).json({ reference: result.reference });
    } catch (error) {
      if (error instanceof InquiryConflict) { res.status(409).json({ error: error.message }); return; }
      next(error);
    }
  });
  return router;
}
