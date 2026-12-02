import { useEffect, useState } from "react";
import { json, request } from "../api";
import { t } from "../i18n";
import type { Locale, Media, Project, ProjectRevision } from "../types";
import { Confirm, Field, Notice, TextArea, useRemote } from "../ui";

type ProjectDraft = {
  slug: string;
  title: string;
  summary: string;
  overview: string;
  value: string;
  attribution: string;
  challenge: string;
  solution: string;
  outcome: string;
  externalUrl: string;
  videoUrl: string;
  seoTitle: string;
  seoDescription: string;
  category: string;
  featured: boolean;
  sortOrder: number;
  technologies: string;
  mediaIds: string[];
};
const empty: ProjectDraft = {
  slug: "",
  title: "",
  summary: "",
  overview: "",
  value: "",
  attribution: "",
  challenge: "",
  solution: "",
  outcome: "",
  externalUrl: "",
  videoUrl: "",
  seoTitle: "",
  seoDescription: "",
  category: "",
  featured: false,
  sortOrder: 0,
  technologies: "",
  mediaIds: [],
};
function fromRevision(row: ProjectRevision | undefined): ProjectDraft {
  return row
    ? {
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        overview: row.overview,
        value: row.value,
        attribution: row.attribution,
        challenge: row.challenge ?? "",
        solution: row.solution ?? "",
        outcome: row.outcome ?? "",
        externalUrl: row.externalUrl ?? "",
        videoUrl: row.videoUrl ?? "",
        seoTitle: row.seoTitle ?? "",
        seoDescription: row.seoDescription ?? "",
        category: row.category,
        featured: row.featured,
        sortOrder: row.sortOrder,
        technologies: row.technologies
          .map((item) => item.technology.name)
          .join("\n"),
        mediaIds: row.media
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((item) => item.mediaId),
      }
    : { ...empty, mediaIds: [] };
}
function payload(draft: ProjectDraft, locale: Locale) {
  return {
    category: draft.category,
    featured: draft.featured,
    sortOrder: draft.sortOrder,
    technologies: draft.technologies
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
    mediaIds: draft.mediaIds,
    translations: [
      {
        locale,
        slug: draft.slug,
        title: draft.title,
        summary: draft.summary,
        overview: draft.overview,
        value: draft.value,
        attribution: draft.attribution,
        challenge: draft.challenge,
        solution: draft.solution,
        outcome: draft.outcome,
        externalUrl: draft.externalUrl,
        videoUrl: draft.videoUrl,
        seoTitle: draft.seoTitle,
        seoDescription: draft.seoDescription,
      },
    ],
  };
}

export function Projects({ locale }: { locale: Locale }) {
  const {
    data,
    error: loadError,
    refresh,
  } = useRemote<{ projects: Project[] }>("/projects");
  const media = useRemote<{ media: Media[] }>("/media");
  const [id, setId] = useState("new");
  const [editLocale, setEditLocale] = useState<Locale>(locale);
  const project = data?.projects.find((item) => item.id === id);
  const revision = project?.revisions.find(
    (item) => item.locale === editLocale && item.state === "DRAFT",
  );
  const live = project?.revisions.find(
    (item) => item.locale === editLocale && item.state === "PUBLISHED",
  );
  const [draft, setDraft] = useState<ProjectDraft>({ ...empty });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    setDraft(fromRevision(revision));
    setError("");
  }, [id, editLocale, revision?.id]);
  function change<K extends keyof ProjectDraft>(
    key: K,
    value: ProjectDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  async function action(run: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await run();
      await refresh();
      setMessage(success);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="stack">
      {loadError && <Notice message={loadError} />}
      <div className="split-workspace">
        <aside className="item-rail">
          <button
            className={id === "new" ? "rail-item active" : "rail-item"}
            onClick={() => setId("new")}
          >
            <small>+</small>
            <strong>{t(locale, "newProject")}</strong>
          </button>
          {data?.projects.map((item) => {
            const name =
              item.revisions.find(
                (row) => row.locale === locale && row.state === "DRAFT",
              )?.title ??
              item.revisions[0]?.title ??
              item.id;
            return (
              <button
                className={id === item.id ? "rail-item active" : "rail-item"}
                key={item.id}
                onClick={() => setId(item.id)}
              >
                <small>
                  {item.archived
                    ? "ARCHIVED"
                    : item.revisions.some((row) => row.state === "PUBLISHED")
                      ? "LIVE"
                      : "DRAFT"}
                </small>
                <strong>{name}</strong>
              </button>
            );
          })}
        </aside>
        <form
          className="panel editorial-form"
          onSubmit={(event) => {
            event.preventDefault();
            void action(
              async () => {
                const body = json(payload(draft, editLocale));
                if (id === "new") {
                  const result = await request<{ id: string }>("/projects", {
                    method: "POST",
                    body,
                  });
                  setId(result.id);
                } else
                  await request(`/projects/${id}/draft/${editLocale}`, {
                    method: "PUT",
                    body,
                  });
              },
              locale === "ar" ? "حُفظت مسودة المشروع." : "Project draft saved.",
            );
          }}
        >
          <div className="section-title">
            <h2>
              {project
                ? (project.revisions[0]?.title ?? project.id)
                : t(locale, "newProject")}
            </h2>
            <span>
              {project?.archived ? "ARCHIVED" : live ? "LIVE" : "DRAFT"}
            </span>
          </div>
          <div className="locale-tabs">
            <button
              type="button"
              className={editLocale === "en" ? "active" : ""}
              onClick={() => setEditLocale("en")}
            >
              EN / English
            </button>
            <button
              type="button"
              className={editLocale === "ar" ? "active" : ""}
              onClick={() => setEditLocale("ar")}
            >
              AR / العربية
            </button>
          </div>
          <div className="form-grid">
            <Field
              label="Slug"
              value={draft.slug}
              onChange={(value) => change("slug", value)}
              required
              hint="lowercase-hyphen-key"
            />
            <Field
              label={locale === "ar" ? "الفئة" : "Category"}
              value={draft.category}
              onChange={(value) => change("category", value)}
              required
            />
            <Field
              label={t(locale, "title")}
              value={draft.title}
              onChange={(value) => change("title", value)}
              required
            />
            <Field
              label={t(locale, "order")}
              type="number"
              value={draft.sortOrder}
              onChange={(value) => change("sortOrder", Number(value))}
            />
          </div>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={draft.featured}
              onChange={(event) => change("featured", event.target.checked)}
            />
            {locale === "ar" ? "مشروع مميز" : "Featured project"}
          </label>
          <TextArea
            label={t(locale, "summary")}
            value={draft.summary}
            onChange={(value) => change("summary", value)}
          />
          <TextArea
            label={locale === "ar" ? "نظرة عامة" : "Overview"}
            value={draft.overview}
            onChange={(value) => change("overview", value)}
            rows={6}
          />
          <div className="form-grid">
            <TextArea
              label={locale === "ar" ? "القيمة" : "Value"}
              value={draft.value}
              onChange={(value) => change("value", value)}
            />
            <TextArea
              label={locale === "ar" ? "الدور الفعلي" : "Personal contribution"}
              value={draft.attribution}
              onChange={(value) => change("attribution", value)}
            />
          </div>
          <div className="form-grid">
            <TextArea
              label={locale === "ar" ? "التحدي" : "Challenge"}
              value={draft.challenge}
              onChange={(value) => change("challenge", value)}
            />
            <TextArea
              label={locale === "ar" ? "الحل" : "Solution"}
              value={draft.solution}
              onChange={(value) => change("solution", value)}
            />
            <TextArea
              label={locale === "ar" ? "النتيجة الموثقة" : "Verified outcome"}
              value={draft.outcome}
              onChange={(value) => change("outcome", value)}
            />
            <TextArea
              label={
                locale === "ar"
                  ? "التقنيات (واحدة لكل سطر)"
                  : "Technologies (one per line)"
              }
              value={draft.technologies}
              onChange={(value) => change("technologies", value)}
            />
          </div>
          <div className="form-grid">
            <Field
              label={locale === "ar" ? "رابط خارجي" : "External URL"}
              value={draft.externalUrl}
              onChange={(value) => change("externalUrl", value)}
            />
            <Field
              label={locale === "ar" ? "رابط الفيديو" : "Video URL"}
              value={draft.videoUrl}
              onChange={(value) => change("videoUrl", value)}
            />
          </div>
          <fieldset className="choices">
            <legend>
              {locale === "ar" ? "الصور المعتمدة" : "Approved screenshots"}
            </legend>
            {media.data?.media
              .filter(
                (row) =>
                  row.state === "PUBLISHED" &&
                  row.mimeType.startsWith("image/"),
              )
              .map((row) => (
                <label key={row.id} className="choice">
                  <input
                    type="checkbox"
                    checked={draft.mediaIds.includes(row.id)}
                    onChange={(event) =>
                      change(
                        "mediaIds",
                        event.target.checked
                          ? [...draft.mediaIds, row.id]
                          : draft.mediaIds.filter((value) => value !== row.id),
                      )
                    }
                  />
                  {row.originalName}
                </label>
              ))}
            <small>
              {locale === "ar"
                ? "اختر الصور بعد موافقة حقوق النشر ووصفها باللغتين."
                : "Select images only after rights and bilingual alt text are approved."}
            </small>
          </fieldset>
          <div className="form-grid">
            <Field
              label={t(locale, "seoTitle")}
              value={draft.seoTitle}
              onChange={(value) => change("seoTitle", value)}
            />
            <Field
              label={t(locale, "seoDescription")}
              value={draft.seoDescription}
              onChange={(value) => change("seoDescription", value)}
            />
          </div>
          {error && <Notice message={error} />}{" "}
          {message && <Notice message={message} success />}
          <div className="actions">
            <button className="primary" disabled={busy}>
              {t(locale, "save")}
            </button>
            <button
              type="button"
              disabled={!revision || busy || project?.archived}
              onClick={() =>
                void action(
                  () =>
                    request(`/projects/${id}/publish/${editLocale}`, {
                      method: "POST",
                    }),
                  locale === "ar" ? "نُشر المشروع." : "Project published.",
                )
              }
            >
              {t(locale, "publish")}
            </button>
            <button
              type="button"
              disabled={!live || busy}
              onClick={() =>
                void action(
                  () =>
                    request(`/projects/${id}/unpublish/${editLocale}`, {
                      method: "POST",
                    }),
                  locale === "ar" ? "أُلغي النشر." : "Project unpublished.",
                )
              }
            >
              {t(locale, "unpublish")}
            </button>
            <button type="button" onClick={() => setPreview(true)}>
              {t(locale, "preview")}
            </button>
          </div>
          {project && (
            <div className="actions secondary-actions">
              <button
                type="button"
                onClick={() =>
                  void action(
                    () =>
                      request(
                        `/projects/${id}/${project.archived ? "restore" : "archive"}`,
                        { method: "POST" },
                      ),
                    project.archived
                      ? "Project restored."
                      : "Project archived.",
                  )
                }
              >
                {t(locale, project.archived ? "restore" : "archive")}
              </button>
              <button type="button" onClick={() => setConfirm(true)}>
                {t(locale, "delete")}
              </button>
            </div>
          )}
        </form>
      </div>
      {preview && (
        <div className="modal-backdrop">
          <div
            className="modal preview-modal"
            role="dialog"
            aria-modal="true"
            aria-label={t(locale, "preview")}
          >
            <button className="modal-close" onClick={() => setPreview(false)}>
              ×
            </button>
            <p className="eyebrow">
              DRAFT PREVIEW / {editLocale.toUpperCase()}
            </p>
            <h2>{draft.title}</h2>
            <p>{draft.summary}</p>
            <div className="preview-body">{draft.overview}</div>
            <h3>{locale === "ar" ? "الدور" : "Contribution"}</h3>
            <p>{draft.attribution}</p>
            <h3>{locale === "ar" ? "القيمة" : "Value"}</h3>
            <p>{draft.value}</p>
          </div>
        </div>
      )}
      {confirm && project && (
        <Confirm
          locale={locale}
          id={project.id}
          label={t(locale, "delete")}
          onCancel={() => setConfirm(false)}
          onConfirm={async () => {
            await request(`/projects/${project.id}`, {
              method: "DELETE",
              headers: { "X-Confirm-Project-Id": project.id },
            });
            setId("new");
            await refresh();
          }}
        />
      )}
    </div>
  );
}
