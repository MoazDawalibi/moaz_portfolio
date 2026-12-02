import { Router } from "express";
import multer from "multer";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import {
  ContentKind,
  type Locale,
  type Prisma,
  type PrismaClient,
} from "@prisma/client";
import { parseContentData, safeUrlSchema, statusSchema } from "@moaz/shared";
import { z } from "zod";
import type { Config } from "./config.js";
import type { AuthRequest } from "./security.js";
import { checkUpload, getFile, optimizePublic, storeFile } from "./media.js";

const homeKeys = new Set([
  "hero",
  "about",
  "work",
  "beyond",
  "journey",
  "contact",
]);
export function validContentKey(kind: ContentKind, key: string) {
  if (kind === "HOMEPAGE") return homeKeys.has(key);
  if (kind === "PROFILE") return key === "main";
  if (kind === "SETTINGS") return key === "site";
  if (kind === "INITIATIVE") return key === "basma" || key === "basma-academy";
  if (kind === "RESUME_SUMMARY") return key === "summary";
  return true;
}

type MediaReferences = {
  mediaId?: string;
  mediaIds?: string[];
  faviconMediaId?: string;
  featuredProjectIds?: string[];
  projectId?: string;
};
function references(
  kind: ContentKind,
  data: Prisma.JsonValue | null,
): MediaReferences {
  const parsed = parseContentData(kind, data);
  return parsed && typeof parsed === "object"
    ? (parsed as MediaReferences)
    : {};
}
export async function assertContentPublishable(
  db: PrismaClient,
  kind: ContentKind,
  locale: Locale,
  data: Prisma.JsonValue | null,
) {
  const refs = references(kind, data);
  const mediaIds = [
    ...new Set([
      ...(refs.mediaIds ?? []),
      ...(refs.mediaId ? [refs.mediaId] : []),
      ...(refs.faviconMediaId ? [refs.faviconMediaId] : []),
    ]),
  ];
  if (mediaIds.length) {
    const count = await db.mediaAsset.count({
      where: {
        id: { in: mediaIds },
        state: "PUBLISHED",
        ...(locale === "en"
          ? { altEn: { not: null } }
          : { altAr: { not: null } }),
      },
    });
    if (count !== mediaIds.length)
      return "Referenced media requires rights approval and localized alt text.";
  }
  const projectIds = [
    ...new Set([
      ...(refs.featuredProjectIds ?? []),
      ...(refs.projectId ? [refs.projectId] : []),
    ]),
  ];
  if (projectIds.length) {
    const count = await db.project.count({
      where: {
        id: { in: projectIds },
        archived: false,
        revisions: { some: { locale, state: "PUBLISHED" } },
      },
    });
    if (count !== projectIds.length)
      return "Featured projects must be published in this language.";
  }
  return null;
}

export async function publishedProjectUsage(
  db: PrismaClient,
  id: string,
  locale?: Locale,
) {
  const rows = await db.contentRevision.findMany({
    where: { state: "PUBLISHED", ...(locale ? { locale } : {}) },
    select: {
      locale: true,
      item: { select: { kind: true, key: true } },
      data: true,
    },
  });
  return rows
    .filter((row) => {
      const refs = references(row.item.kind, row.data);
      return refs.projectId === id || refs.featuredProjectIds?.includes(id);
    })
    .map((row) => ({
      locale: row.locale,
      kind: row.item.kind,
      key: row.item.key,
    }));
}

async function mediaUsage(db: PrismaClient, id: string) {
  const [project, resume, content] = await Promise.all([
    db.projectMedia.findMany({
      where: { mediaId: id },
      select: {
        revision: { select: { state: true, locale: true, projectId: true } },
      },
    }),
    db.resumeDocument.findMany({
      where: { mediaId: id },
      select: { locale: true, state: true },
    }),
    db.contentRevision.findMany({
      select: {
        state: true,
        locale: true,
        item: { select: { kind: true, key: true } },
        data: true,
      },
    }),
  ]);
  const contentUses = content
    .filter((row) => {
      const refs = references(row.item.kind, row.data);
      return (
        refs.mediaId === id ||
        refs.faviconMediaId === id ||
        refs.mediaIds?.includes(id)
      );
    })
    .map((row) => ({
      kind: row.item.kind,
      key: row.item.key,
      state: row.state,
      locale: row.locale,
    }));
  return {
    project: project.map((row) => row.revision),
    resume,
    content: contentUses,
    total: project.length + resume.length + contentUses.length,
  };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});
const uuid = z.string().uuid();
export function adminExtraRouter(db: PrismaClient, config: Config) {
  const router = Router();
  router.get("/content/status", async (_req, res) => {
    const rows = await db.contentItem.findMany({
      include: {
        revisions: { select: { locale: true, state: true, updatedAt: true } },
      },
      orderBy: [{ kind: "asc" }, { sortOrder: "asc" }],
    });
    res.json({
      items: rows.map(({ id, kind, key, archived, revisions }) => ({
        id,
        kind,
        key,
        archived,
        revisions,
      })),
    });
  });
  router.post("/content/:kind/:key/archive", async (req: AuthRequest, res) => {
    const kind = z.nativeEnum(ContentKind).parse(req.params.kind);
    const key = z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100)
      .parse(req.params.key);
    if (
      kind === "HOMEPAGE" ||
      kind === "PROFILE" ||
      kind === "SETTINGS" ||
      kind === "INITIATIVE" ||
      kind === "RESUME_SUMMARY"
    ) {
      res
        .status(409)
        .json({ error: "Fixed content slots cannot be archived." });
      return;
    }
    const item = await db.contentItem.findUnique({
      where: { kind_key: { kind, key } },
    });
    if (!item) {
      res.sendStatus(404);
      return;
    }
    await db.$transaction(async (tx) => {
      await tx.contentItem.update({
        where: { id: item.id },
        data: { archived: true },
      });
      await tx.contentRevision.deleteMany({
        where: { itemId: item.id, state: "PUBLISHED" },
      });
      await tx.auditLog.create({
        data: {
          actorId: req.admin!.id,
          action: "content.archive",
          target: item.id,
        },
      });
    });
    res.sendStatus(204);
  });
  router.get("/projects/:id", async (req, res) => {
    const id = uuid.parse(req.params.id);
    const project = await db.project.findUnique({
      where: { id },
      include: {
        revisions: {
          include: {
            technologies: { include: { technology: true } },
            media: true,
          },
        },
      },
    });
    if (!project) {
      res.sendStatus(404);
      return;
    }
    res.json({ project });
  });
  router.post("/projects/:id/archive", async (req: AuthRequest, res) => {
    const id = uuid.parse(req.params.id);
    const project = await db.project.findUnique({ where: { id } });
    if (!project) {
      res.sendStatus(404);
      return;
    }
    if ((await publishedProjectUsage(db, id)).length) {
      res
        .status(409)
        .json({
          error: "Remove this project from published content before archiving.",
        });
      return;
    }
    await db.$transaction(async (tx) => {
      await tx.project.update({ where: { id }, data: { archived: true } });
      await tx.auditLog.create({
        data: { actorId: req.admin!.id, action: "project.archive", target: id },
      });
    });
    res.sendStatus(204);
  });
  router.post("/projects/:id/restore", async (req: AuthRequest, res) => {
    const id = uuid.parse(req.params.id);
    const project = await db.project.findUnique({ where: { id } });
    if (!project) {
      res.sendStatus(404);
      return;
    }
    await db.$transaction(async (tx) => {
      await tx.project.update({ where: { id }, data: { archived: false } });
      await tx.auditLog.create({
        data: { actorId: req.admin!.id, action: "project.restore", target: id },
      });
    });
    res.sendStatus(204);
  });
  router.delete("/projects/:id", async (req: AuthRequest, res) => {
    const id = uuid.parse(req.params.id);
    if (req.header("x-confirm-project-id") !== id) {
      res
        .status(409)
        .json({ error: "Exact project ID confirmation required." });
      return;
    }
    const project = await db.project.findUnique({
      where: { id },
      include: { revisions: { select: { id: true, state: true } } },
    });
    if (!project) {
      res.sendStatus(404);
      return;
    }
    if (project.revisions.some((row) => row.state === "PUBLISHED")) {
      res
        .status(409)
        .json({
          error: "Unpublish every language before deleting this project.",
        });
      return;
    }
    if ((await publishedProjectUsage(db, id)).length) {
      res
        .status(409)
        .json({
          error: "Remove this project from published content before deleting.",
        });
      return;
    }
    await db.$transaction(async (tx) => {
      for (const revision of project.revisions)
        await tx.projectRevision.delete({ where: { id: revision.id } });
      await tx.project.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: req.admin!.id, action: "project.delete", target: id },
      });
    });
    res.sendStatus(204);
  });
  router.get("/media/:id/usage", async (req, res) => {
    const id = uuid.parse(req.params.id);
    if (
      !(await db.mediaAsset.findUnique({ where: { id }, select: { id: true } }))
    ) {
      res.sendStatus(404);
      return;
    }
    res.json(await mediaUsage(db, id));
  });
  router.get("/media/:id/preview", async (req, res) => {
    const id = uuid.parse(req.params.id);
    const asset = await db.mediaAsset.findUnique({ where: { id } });
    if (!asset || asset.mimeType === "application/pdf") {
      res.sendStatus(404);
      return;
    }
    const bytes = await getFile(config, asset.storageKey, "public");
    res
      .set({
        "Content-Type": asset.mimeType,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      })
      .send(bytes);
  });
  router.post(
    "/media/:id/replace",
    upload.single("file"),
    async (req: AuthRequest, res) => {
      const id = uuid.parse(req.params.id);
      if (
        !(await db.mediaAsset.findUnique({
          where: { id },
          select: { id: true },
        }))
      ) {
        res.sendStatus(404);
        return;
      }
      if (!req.file) {
        res.status(422).json({ error: "Image required." });
        return;
      }
      const checked = checkUpload(
        req.file.buffer,
        req.file.originalname,
        "public",
      );
      const optimized = await optimizePublic(checked);
      const storageKey = await storeFile(config, optimized, "public");
      try {
        const asset = await db.$transaction(async (tx) => {
          const row = await tx.mediaAsset.create({
            data: {
              state: "READY",
              storageKey,
              originalName: checked.originalName,
              mimeType: optimized.mimeType,
              byteSize: optimized.bytes.length,
              sha256: optimized.sha256,
            },
          });
          await tx.auditLog.create({
            data: {
              actorId: req.admin!.id,
              action: "media.replace.upload",
              target: `${id}:${row.id}`,
            },
          });
          return row;
        });
        res.status(201).json({ id: asset.id, replaces: id });
      } catch (error) {
        await unlink(join(config.publicRoot, storageKey)).catch(
          () => undefined,
        );
        throw error;
      }
    },
  );
  router.delete("/media/:id", async (req: AuthRequest, res) => {
    const id = uuid.parse(req.params.id);
    if (req.header("x-confirm-media-id") !== id) {
      res.status(409).json({ error: "Exact media ID confirmation required." });
      return;
    }
    const asset = await db.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      res.sendStatus(404);
      return;
    }
    const usage = await mediaUsage(db, id);
    if (usage.total || asset.state === "PUBLISHED") {
      res
        .status(409)
        .json({ error: "Published or referenced media must be retained." });
      return;
    }
    await db.$transaction(async (tx) => {
      await tx.mediaAsset.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: req.admin!.id, action: "media.delete", target: id },
      });
    });
    await unlink(join(config.publicRoot, asset.storageKey)).catch(
      () => undefined,
    );
    res.sendStatus(204);
  });
  router.get("/resume/documents", async (_req, res) => {
    res.json({
      documents: await db.resumeDocument.findMany({
        include: {
          media: { select: { id: true, originalName: true, createdAt: true } },
        },
      }),
    });
  });
  router.get("/social", async (_req, res) => {
    res.json({
      links: await db.socialLink.findMany({ orderBy: { sortOrder: "asc" } }),
    });
  });
  router.post("/social", async (req: AuthRequest, res) => {
    const input = z
      .object({
        label: z.string().trim().min(1).max(100),
        url: safeUrlSchema,
        sortOrder: z.number().int().min(0),
        published: z.boolean(),
      })
      .strict()
      .parse(req.body);
    const link = await db.$transaction(async (tx) => {
      const row = await tx.socialLink.create({ data: input });
      await tx.auditLog.create({
        data: {
          actorId: req.admin!.id,
          action: "social.create",
          target: row.id,
        },
      });
      return row;
    });
    res.status(201).json({ id: link.id });
  });
  router.delete("/social/:id", async (req: AuthRequest, res) => {
    const id = uuid.parse(req.params.id);
    if (req.header("x-confirm-social-id") !== id) {
      res.status(409).json({ error: "Exact link ID confirmation required." });
      return;
    }
    await db.$transaction(async (tx) => {
      await tx.socialLink.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: req.admin!.id, action: "social.delete", target: id },
      });
    });
    res.sendStatus(204);
  });
  router.get("/inquiries/search", async (req, res) => {
    const query = z
      .object({
        q: z.string().trim().max(120).optional(),
        status: statusSchema.optional(),
        sort: z.enum(["newest", "oldest", "updated"]).default("newest"),
        page: z.coerce.number().int().min(1).max(10000).default(1),
      })
      .parse(req.query);
    const where: Prisma.ProjectInquiryWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.q
        ? {
            OR: [
              { reference: { contains: query.q, mode: "insensitive" } },
              { fullName: { contains: query.q, mode: "insensitive" } },
              { email: { contains: query.q, mode: "insensitive" } },
              { title: { contains: query.q, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [total, inquiries] = await Promise.all([
      db.projectInquiry.count({ where }),
      db.projectInquiry.findMany({
        where,
        select: {
          id: true,
          reference: true,
          fullName: true,
          email: true,
          title: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy:
          query.sort === "updated"
            ? { updatedAt: "desc" }
            : { createdAt: query.sort === "oldest" ? "asc" : "desc" },
        skip: (query.page - 1) * 50,
        take: 50,
      }),
    ]);
    res.json({ inquiries, total, page: query.page, pageSize: 50 });
  });
  router.delete("/inquiries/:id", async (req, res) => {
    uuid.parse(req.params.id);
    res
      .status(409)
      .json({
        error:
          "Inquiry deletion requires an approved retention policy and an exact target review. Archive the inquiry meanwhile.",
      });
  });
  router.post("/inquiries/:id/archive", async (req: AuthRequest, res) => {
    const id = uuid.parse(req.params.id);
    const inquiry = await db.projectInquiry.findUnique({
      where: { id },
      select: { status: true },
    });
    if (!inquiry) {
      res.sendStatus(404);
      return;
    }
    await db.$transaction(async (tx) => {
      await tx.projectInquiry.update({
        where: { id },
        data: { status: "ARCHIVED" },
      });
      await tx.inquiryStatusHistory.create({
        data: {
          inquiryId: id,
          actorId: req.admin!.id,
          from: inquiry.status,
          to: "ARCHIVED",
        },
      });
      await tx.auditLog.create({
        data: { actorId: req.admin!.id, action: "inquiry.archive", target: id },
      });
    });
    res.sendStatus(204);
  });
  return router;
}
