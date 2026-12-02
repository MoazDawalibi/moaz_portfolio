import { useEffect, useMemo, useState } from "react";
import { json, request } from "../api";
import { t, type Section } from "../i18n";
import type {
  ContentItem,
  ContentKind,
  ContentRevision,
  Locale,
  Media,
  Project,
} from "../types";
import { Confirm, Field, Notice, Select, TextArea, useRemote } from "../ui";

type Entry = { kind: ContentKind; key: string; label: string };
const fixed: Partial<Record<Section, Entry[]>> = {
  profile: [
    { kind: "PROFILE", key: "main", label: "Personal profile / الملف الشخصي" },
  ],
  homepage: [
    { kind: "HOMEPAGE", key: "hero", label: "01 / Hero — الرئيسية" },
    {
      kind: "HOMEPAGE",
      key: "about",
      label: "02 / About & expertise — النبذة",
    },
    { kind: "HOMEPAGE", key: "work", label: "03 / Selected work — الأعمال" },
    {
      kind: "HOMEPAGE",
      key: "beyond",
      label: "04 / Beyond development — ما بعد التطوير",
    },
    { kind: "HOMEPAGE", key: "journey", label: "05 / My journey — رحلتي" },
    {
      kind: "HOMEPAGE",
      key: "contact",
      label: "06 / Let’s work together — لنعمل معًا",
    },
  ],
  initiatives: [
    { kind: "INITIATIVE", key: "basma", label: "BASMA / بصمة" },
    {
      kind: "INITIATIVE",
      key: "basma-academy",
      label: "BASMA Academy / أكاديمية بصمة",
    },
  ],
  resume: [
    {
      kind: "RESUME_SUMMARY",
      key: "summary",
      label: "Professional summary / الملخص المهني",
    },
  ],
  settings: [
    {
      kind: "SETTINGS",
      key: "site",
      label: "Website settings / إعدادات الموقع",
    },
  ],
};
const resumeKinds: ContentKind[] = [
  "RESUME_EXPERIENCE",
  "RESUME_EDUCATION",
  "RESUME_CERTIFICATION",
  "RESUME_SKILL",
  "RESUME_LANGUAGE",
  "RESUME_PROJECT",
];
type DataField = {
  key: string;
  en: string;
  ar: string;
  type?:
    | "boolean"
    | "lines"
    | "links"
    | "media"
    | "medias"
    | "project"
    | "projects"
    | "email"
    | "url";
};
const fields: Partial<Record<ContentKind, DataField[]>> = {
  PROFILE: [
    { key: "professionalTitle", en: "Professional title", ar: "المسمى المهني" },
    { key: "heroHeadline", en: "Hero headline", ar: "عنوان الواجهة" },
    { key: "heroDescription", en: "Hero description", ar: "وصف الواجهة" },
    { key: "email", en: "Public email", ar: "البريد العام", type: "email" },
    { key: "phone", en: "Public phone", ar: "الهاتف العام" },
    { key: "availability", en: "Availability statement", ar: "حالة التوفر" },
    {
      key: "links",
      en: "Social links (one Label | URL per line)",
      ar: "الروابط (اسم | رابط لكل سطر)",
      type: "links",
    },
    {
      key: "mediaId",
      en: "Portrait asset",
      ar: "الصورة الشخصية",
      type: "media",
    },
  ],
  HOMEPAGE: [
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
    { key: "ctaLabel", en: "Call to action", ar: "نص الدعوة" },
    {
      key: "ctaUrl",
      en: "Action URL or local path",
      ar: "رابط الدعوة",
      type: "url",
    },
    {
      key: "featuredProjectIds",
      en: "Featured projects",
      ar: "المشاريع المميزة",
      type: "projects",
    },
    {
      key: "technologies",
      en: "Selected technologies (one per line)",
      ar: "التقنيات (واحدة لكل سطر)",
      type: "lines",
    },
    { key: "mediaIds", en: "Section images", ar: "صور القسم", type: "medias" },
  ],
  EXPERTISE: [
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
    {
      key: "technologies",
      en: "Technologies (one per line)",
      ar: "التقنيات",
      type: "lines",
    },
  ],
  INITIATIVE: [
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
    { key: "founderRole", en: "Founder role", ar: "دور المؤسس" },
    { key: "website", en: "Website", ar: "الموقع", type: "url" },
    { key: "featured", en: "Featured content", ar: "محتوى مميز" },
    {
      key: "services",
      en: "Services or focus (one per line)",
      ar: "الخدمات أو المجالات",
      type: "lines",
    },
    {
      key: "links",
      en: "Social links (Label | URL)",
      ar: "الروابط (اسم | رابط)",
      type: "links",
    },
    { key: "mediaId", en: "Logo", ar: "الشعار", type: "media" },
    { key: "mediaIds", en: "Images", ar: "الصور", type: "medias" },
  ],
  JOURNEY: [
    { key: "date", en: "Date or period", ar: "التاريخ أو الفترة" },
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  RESUME_EXPERIENCE: [
    { key: "organization", en: "Organization", ar: "الجهة" },
    { key: "date", en: "Period", ar: "الفترة" },
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  RESUME_EDUCATION: [
    { key: "organization", en: "Institution", ar: "المؤسسة" },
    { key: "date", en: "Period", ar: "الفترة" },
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  RESUME_CERTIFICATION: [
    { key: "organization", en: "Issuer", ar: "الجهة المانحة" },
    { key: "date", en: "Date", ar: "التاريخ" },
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  RESUME_SKILL: [
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  RESUME_LANGUAGE: [
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  RESUME_SUMMARY: [
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  RESUME_PROJECT: [
    {
      key: "projectId",
      en: "Published project",
      ar: "المشروع المنشور",
      type: "project",
    },
    { key: "visible", en: "Visible", ar: "ظاهر", type: "boolean" },
  ],
  SETTINGS: [
    {
      key: "siteUrl",
      en: "Canonical site URL",
      ar: "رابط الموقع الأساسي",
      type: "url",
    },
    {
      key: "contactEmail",
      en: "Contact email",
      ar: "بريد التواصل",
      type: "email",
    },
    { key: "contactPhone", en: "Contact phone", ar: "هاتف التواصل" },
    {
      key: "defaultLanguage",
      en: "Default language (en or ar)",
      ar: "اللغة الافتراضية",
    },
    {
      key: "notificationsEnabled",
      en: "Email notifications enabled",
      ar: "إشعارات البريد مفعلة",
      type: "boolean",
    },
    {
      key: "notificationEmail",
      en: "Notification destination",
      ar: "عنوان الإشعارات",
      type: "email",
    },
    { key: "privacyText", en: "Privacy policy text", ar: "نص الخصوصية" },
    {
      key: "mediaId",
      en: "Open Graph image",
      ar: "صورة المشاركة",
      type: "media",
    },
    {
      key: "faviconMediaId",
      en: "Favicon asset",
      ar: "أيقونة الموقع",
      type: "media",
    },
  ],
};
const blank = {
  title: "",
  summary: "",
  body: "",
  sortOrder: 0,
  seoTitle: "",
  seoDescription: "",
  data: {} as Record<string, unknown>,
};
function fromRevision(revision: ContentRevision | undefined) {
  return revision
    ? {
        title: revision.title,
        summary: revision.summary ?? "",
        body: revision.body ?? "",
        sortOrder: revision.sortOrder,
        seoTitle: revision.seoTitle ?? "",
        seoDescription: revision.seoDescription ?? "",
        data: revision.data ?? {},
      }
    : { ...blank, data: {} };
}
function textValue(value: unknown, type?: DataField["type"]) {
  if (type === "links" && Array.isArray(value))
    return value
      .map((item) =>
        typeof item === "object" && item !== null
          ? `${String((item as { label?: string }).label ?? "")} | ${String((item as { url?: string }).url ?? "")}`
          : "",
      )
      .join("\n");
  if (Array.isArray(value)) return value.join("\n");
  return typeof value === "string" ? value : "";
}
function parseValue(value: string, type?: DataField["type"]) {
  if (type === "lines")
    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  if (type === "links")
    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const [label, ...url] = item.split("|");
        return { label: (label ?? "").trim(), url: url.join("|").trim() };
      });
  return value;
}

export function ContentWorkspace({
  locale,
  section,
}: {
  locale: Locale;
  section: Section;
}) {
  const content = useRemote<{ items: ContentItem[] }>("/content");
  const media = useRemote<{ media: Media[] }>("/media");
  const projects = useRemote<{ projects: Project[] }>("/projects");
  const entries = useMemo(() => {
    const base = fixed[section] ?? [];
    if (section !== "journey" && section !== "resume" && section !== "homepage")
      return base;
    const kinds =
      section === "journey"
        ? ["JOURNEY"]
        : section === "resume"
          ? resumeKinds
          : ["EXPERTISE"];
    const custom =
      content.data?.items
        .filter((item) => kinds.includes(item.kind) && !item.archived)
        .map((item) => ({
          kind: item.kind,
          key: item.key,
          label: `${item.kind} / ${item.revisions.find((revision) => revision.locale === locale && revision.state === "DRAFT")?.title ?? item.key}`,
        })) ?? [];
    return [...base, ...custom];
  }, [content.data, section, locale]);
  const [selected, setSelected] = useState("");
  useEffect(() => {
    setSelected("");
    setNewKind(
      section === "journey"
        ? "JOURNEY"
        : section === "homepage"
          ? "EXPERTISE"
          : "RESUME_EXPERIENCE",
    );
  }, [section]);
  const pending = selected.match(/^([A-Z_]+)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
  const allowedPending =
    section === "homepage"
      ? ["EXPERTISE"]
      : section === "journey"
        ? ["JOURNEY"]
        : section === "resume"
          ? resumeKinds
          : [];
  const entry =
    entries.find((item) => `${item.kind}/${item.key}` === selected) ??
    (pending && (allowedPending as string[]).includes(pending[1] ?? "")
      ? {
          kind: pending[1] as ContentKind,
          key: pending[2]!,
          label: `${pending[1]} / ${pending[2]}`,
        }
      : entries[0]);
  const [draft, setDraft] = useState(fromRevision(undefined));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [newKind, setNewKind] = useState<ContentKind>(
    section === "journey"
      ? "JOURNEY"
      : section === "homepage"
        ? "EXPERTISE"
        : "RESUME_EXPERIENCE",
  );
  const [newKey, setNewKey] = useState("");
  const [confirmArchive, setConfirmArchive] = useState(false);
  const item = content.data?.items.find(
    (row) => row.kind === entry?.kind && row.key === entry.key,
  );
  const revision = item?.revisions.find(
    (row) => row.locale === locale && row.state === "DRAFT",
  );
  const published = item?.revisions.some(
    (row) => row.locale === locale && row.state === "PUBLISHED",
  );
  useEffect(() => {
    setDraft(fromRevision(revision));
    setError("");
    setPreview(false);
  }, [entry?.kind, entry?.key, locale, revision?.id]);
  const url = entry ? `/content/${entry.kind}/${entry.key}` : "";
  async function action(run: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await run();
      await content.refresh();
      setMessage(success);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  function setData(key: string, value: unknown) {
    setDraft((current) => ({
      ...current,
      data: { ...current.data, [key]: value },
    }));
  }
  return (
    <div className="stack">
      {content.error && <Notice message={content.error} />}
      <div className="workspace-toolbar">
        <Select
          label={locale === "ar" ? "المحتوى" : "Content item"}
          value={entry ? `${entry.kind}/${entry.key}` : ""}
          onChange={setSelected}
          options={(entry &&
          !entries.some(
            (row) => row.kind === entry.kind && row.key === entry.key,
          )
            ? [...entries, entry]
            : entries
          ).map((row) => ({
            value: `${row.kind}/${row.key}`,
            label: row.label,
          }))}
        />
        <div className="toolbar-meta">
          <span className={published ? "state published" : "state"}>
            {published ? t(locale, "published") : t(locale, "draft")}
          </span>
          <small>
            {entry?.kind} / {entry?.key}
          </small>
        </div>
      </div>
      {(section === "journey" ||
        section === "resume" ||
        section === "homepage") && (
        <details className="create-entry">
          <summary>{t(locale, "newEntry")} +</summary>
          <div className="form-grid">
            <Select
              label={locale === "ar" ? "النوع" : "Type"}
              value={newKind}
              onChange={(value) => setNewKind(value as ContentKind)}
              options={(section === "journey"
                ? ["JOURNEY"]
                : section === "homepage"
                  ? ["EXPERTISE"]
                  : resumeKinds
              ).map((value) => ({ value, label: value }))}
            />
            <Field
              label={t(locale, "key")}
              value={newKey}
              onChange={setNewKey}
              hint="lowercase-hyphen-key"
            />
          </div>
          <button
            disabled={!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(newKey)}
            onClick={() => {
              setSelected(`${newKind}/${newKey}`);
              setNewKey("");
            }}
          >
            {t(locale, "create")}
          </button>
        </details>
      )}
      {entry ? (
        <form
          className="panel editorial-form"
          onSubmit={(event) => {
            event.preventDefault();
            void action(
              () =>
                request(`${url}/draft/${locale}`, {
                  method: "PUT",
                  body: json({
                    ...draft,
                    summary: draft.summary || null,
                    body: draft.body || null,
                    seoTitle: draft.seoTitle || null,
                    seoDescription: draft.seoDescription || null,
                  }),
                }),
              locale === "ar" ? "حُفظت المسودة." : "Draft saved.",
            );
          }}
        >
          <div className="section-title">
            <h2>{entry.label}</h2>
            <span>
              {locale.toUpperCase()} / {published ? "LIVE" : "DRAFT ONLY"}
            </span>
          </div>
          <div className="form-grid">
            <Field
              label={t(locale, "title")}
              value={draft.title}
              onChange={(value) =>
                setDraft((current) => ({ ...current, title: value }))
              }
              required
            />
            <Field
              label={t(locale, "order")}
              value={draft.sortOrder}
              type="number"
              onChange={(value) =>
                setDraft((current) => ({
                  ...current,
                  sortOrder: Number(value),
                }))
              }
            />
          </div>
          <TextArea
            label={t(locale, "summary")}
            value={draft.summary}
            onChange={(value) =>
              setDraft((current) => ({ ...current, summary: value }))
            }
          />
          <TextArea
            label={t(locale, "body")}
            value={draft.body}
            onChange={(value) =>
              setDraft((current) => ({ ...current, body: value }))
            }
            rows={7}
          />
          <div className="form-grid">
            {(fields[entry.kind] ?? []).map((field) => (
              <div
                key={field.key}
                className={
                  field.type === "medias" || field.type === "projects"
                    ? "full"
                    : ""
                }
              >
                {field.type === "boolean" ? (
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.data[field.key] ?? true)}
                      onChange={(event) =>
                        setData(field.key, event.target.checked)
                      }
                    />
                    {locale === "ar" ? field.ar : field.en}
                  </label>
                ) : field.type === "media" ? (
                  <Select
                    label={locale === "ar" ? field.ar : field.en}
                    value={String(draft.data[field.key] ?? "")}
                    onChange={(value) => setData(field.key, value || undefined)}
                    options={[
                      { value: "", label: "—" },
                      ...(media.data?.media
                        .filter(
                          (row) =>
                            row.state === "PUBLISHED" &&
                            row.mimeType.startsWith("image/"),
                        )
                        .map((row) => ({
                          value: row.id,
                          label: `${row.originalName} · ${row.id.slice(0, 8)}`,
                        })) ?? []),
                    ]}
                  />
                ) : field.type === "project" ? (
                  <Select
                    label={locale === "ar" ? field.ar : field.en}
                    value={String(draft.data[field.key] ?? "")}
                    onChange={(value) => setData(field.key, value || undefined)}
                    options={[
                      { value: "", label: "—" },
                      ...(projects.data?.projects
                        .filter(
                          (row) =>
                            !row.archived &&
                            row.revisions.some(
                              (rev) =>
                                rev.locale === locale &&
                                rev.state === "PUBLISHED",
                            ),
                        )
                        .map((row) => ({
                          value: row.id,
                          label:
                            row.revisions.find(
                              (rev) =>
                                rev.locale === locale &&
                                rev.state === "PUBLISHED",
                            )?.title ?? row.id,
                        })) ?? []),
                    ]}
                  />
                ) : field.type === "medias" || field.type === "projects" ? (
                  <fieldset className="choices">
                    <legend>{locale === "ar" ? field.ar : field.en}</legend>
                    {(field.type === "medias"
                      ? media.data?.media
                          .filter(
                            (row) =>
                              row.state === "PUBLISHED" &&
                              row.mimeType.startsWith("image/"),
                          )
                          .map((row) => ({
                            id: row.id,
                            name: row.originalName,
                          }))
                      : projects.data?.projects
                          .filter(
                            (row) =>
                              !row.archived &&
                              row.revisions.some(
                                (rev) =>
                                  rev.locale === locale &&
                                  rev.state === "PUBLISHED",
                              ),
                          )
                          .map((row) => ({
                            id: row.id,
                            name:
                              row.revisions.find(
                                (rev) =>
                                  rev.locale === locale &&
                                  rev.state === "PUBLISHED",
                              )?.title ?? row.id,
                          }))
                    )?.map((option) => (
                      <label key={option.id} className="choice">
                        <input
                          type="checkbox"
                          checked={
                            Array.isArray(draft.data[field.key]) &&
                            (draft.data[field.key] as string[]).includes(
                              option.id,
                            )
                          }
                          onChange={(event) => {
                            const current = Array.isArray(draft.data[field.key])
                              ? (draft.data[field.key] as string[])
                              : [];
                            setData(
                              field.key,
                              event.target.checked
                                ? [...current, option.id]
                                : current.filter(
                                    (value) => value !== option.id,
                                  ),
                            );
                          }}
                        />
                        {option.name}
                      </label>
                    )) ?? null}
                    <small>
                      {locale === "ar"
                        ? "تظهر هنا العناصر المنشورة فقط."
                        : "Only published items appear here."}
                    </small>
                  </fieldset>
                ) : field.type === "lines" ||
                  field.type === "links" ||
                  field.key === "privacyText" ? (
                  <TextArea
                    label={locale === "ar" ? field.ar : field.en}
                    value={textValue(draft.data[field.key], field.type)}
                    onChange={(value) =>
                      setData(field.key, parseValue(value, field.type))
                    }
                  />
                ) : (
                  <Field
                    label={locale === "ar" ? field.ar : field.en}
                    type={field.type === "email" ? "email" : "text"}
                    value={textValue(draft.data[field.key])}
                    onChange={(value) => setData(field.key, value)}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="form-grid">
            <Field
              label={t(locale, "seoTitle")}
              value={draft.seoTitle}
              onChange={(value) =>
                setDraft((current) => ({ ...current, seoTitle: value }))
              }
            />
            <Field
              label={t(locale, "seoDescription")}
              value={draft.seoDescription}
              onChange={(value) =>
                setDraft((current) => ({ ...current, seoDescription: value }))
              }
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
              disabled={!revision || busy}
              onClick={() =>
                void action(
                  () => request(`${url}/publish/${locale}`, { method: "POST" }),
                  locale === "ar" ? "نُشر المحتوى." : "Content published.",
                )
              }
            >
              {t(locale, "publish")}
            </button>
            <button
              type="button"
              disabled={!published || busy}
              onClick={() =>
                void action(
                  () =>
                    request(`${url}/unpublish/${locale}`, { method: "POST" }),
                  locale === "ar" ? "أُلغي النشر." : "Content unpublished.",
                )
              }
            >
              {t(locale, "unpublish")}
            </button>
            <button type="button" onClick={() => setPreview(true)}>
              {t(locale, "preview")}
            </button>
            {item && !fixed[section]?.some((row) => row.key === entry.key) && (
              <button type="button" onClick={() => setConfirmArchive(true)}>
                {t(locale, "archive")}
              </button>
            )}
          </div>
          <p className="muted small">
            {locale === "ar"
              ? "احفظ المسودة أولًا، ثم انشرها بعد مراجعة الحقائق والحقوق. إرسال الإشعارات غير مهيأ حتى الآن."
              : "Save the draft, then publish after reviewing claims and rights. Notification delivery is not configured yet."}
          </p>
        </form>
      ) : (
        <p>{t(locale, "empty")}</p>
      )}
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
            <p className="eyebrow">DRAFT PREVIEW / {entry?.kind}</p>
            <h2>{draft.title || "—"}</h2>
            <p>{draft.summary}</p>
            <div className="preview-body">{draft.body}</div>
            <dl className="meta-list">
              {(entry ? (fields[entry.kind] ?? []) : [])
                .filter((field) => draft.data[field.key] !== undefined)
                .map((field) => (
                  <div key={field.key}>
                    <dt>{locale === "ar" ? field.ar : field.en}</dt>
                    <dd>
                      {typeof draft.data[field.key] === "boolean"
                        ? draft.data[field.key]
                          ? "Yes"
                          : "No"
                        : textValue(draft.data[field.key], field.type)}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        </div>
      )}
      {confirmArchive && entry && (
        <Confirm
          locale={locale}
          id={`${entry.kind}/${entry.key}`}
          label={t(locale, "archive")}
          onCancel={() => setConfirmArchive(false)}
          onConfirm={async () => {
            await request(`${url}/archive`, { method: "POST" });
            await content.refresh();
            setSelected("");
          }}
        />
      )}
      {section === "resume" && <ResumeDocuments locale={locale} />}
      {section === "settings" && <SocialLinks locale={locale} />}
    </div>
  );
}

function ResumeDocuments({ locale }: { locale: Locale }) {
  const { data, refresh } = useRemote<{
    documents: {
      locale: Locale;
      media: { id: string; originalName: string; createdAt: string };
    }[];
  }>("/resume/documents");
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState("");
  const [scope, setScope] = useState("");
  const [target, setTarget] = useState<Locale>(locale);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <section className="panel">
      <div className="section-title">
        <h2>
          {locale === "ar" ? "ملفات PDF المعتمدة" : "Approved PDF documents"}
        </h2>
        <span>EN / AR</span>
      </div>
      <div className="rows">
        {data?.documents.map((row) => (
          <div className="row" key={row.locale}>
            <strong>
              {row.locale.toUpperCase()} / {row.media.originalName}
            </strong>
            <small>{row.media.id}</small>
          </div>
        ))}
      </div>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (!file) return;
          setError("");
          const body = new FormData();
          body.set("file", file);
          body.set("source", source);
          body.set("scope", scope);
          try {
            await request(`/resume/${target}/document`, {
              method: "POST",
              body,
            });
            setMessage(
              locale === "ar" ? "نُشر ملف السيرة." : "Résumé PDF published.",
            );
            setFile(null);
            await refresh();
          } catch (issue) {
            setError(issue instanceof Error ? issue.message : "Upload failed");
          }
        }}
      >
        <div className="form-grid">
          <Select
            label={t(locale, "language")}
            value={target}
            onChange={(value) => setTarget(value as Locale)}
            options={[
              { value: "en", label: "English" },
              { value: "ar", label: "العربية" },
            ]}
          />
          <label className="field">
            <span>PDF</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              required
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <Field
            label={t(locale, "rights")}
            value={source}
            onChange={setSource}
            required
          />
          <Field
            label={t(locale, "scope")}
            value={scope}
            onChange={setScope}
            required
          />
        </div>
        <p className="muted small">
          {locale === "ar"
            ? "رفع الملف ينشره مباشرة بعد تأكيد الحقوق. راجع المحتوى قبل الرفع."
            : "Uploading publishes this PDF immediately after rights confirmation. Review its contents first."}
        </p>
        {error && <Notice message={error} />}{" "}
        {message && <Notice message={message} success />}
        <button disabled={!file || !source || !scope}>
          {locale === "ar" ? "نشر PDF" : "Publish PDF"}
        </button>
      </form>
    </section>
  );
}

type Social = {
  id: string;
  label: string;
  url: string;
  sortOrder: number;
  published: boolean;
};
function SocialLinks({ locale }: { locale: Locale }) {
  const { data, refresh } = useRemote<{ links: Social[] }>("/social");
  const [editing, setEditing] = useState<Social>({
    id: "",
    label: "",
    url: "",
    sortOrder: 0,
    published: false,
  });
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="panel">
      <div className="section-title">
        <h2>{locale === "ar" ? "الروابط الاجتماعية" : "Social links"}</h2>
        <span>{data?.links.length ?? 0} LINKS</span>
      </div>
      <div className="rows">
        {data?.links.map((row) => (
          <button
            className="row row-button"
            key={row.id}
            onClick={() => setEditing(row)}
          >
            <strong>{row.label}</strong>
            <small>
              {row.published ? t(locale, "published") : t(locale, "draft")} ·{" "}
              {row.url}
            </small>
          </button>
        ))}
      </div>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          try {
            await request(editing.id ? `/social/${editing.id}` : "/social", {
              method: editing.id ? "PUT" : "POST",
              body: json({
                label: editing.label,
                url: editing.url,
                sortOrder: editing.sortOrder,
                published: editing.published,
              }),
            });
            await refresh();
            setEditing({
              id: "",
              label: "",
              url: "",
              sortOrder: 0,
              published: false,
            });
          } catch (issue) {
            setError(issue instanceof Error ? issue.message : "Save failed");
          }
        }}
      >
        <div className="form-grid">
          <Field
            label={t(locale, "title")}
            value={editing.label}
            onChange={(value) =>
              setEditing((current) => ({ ...current, label: value }))
            }
            required
          />
          <Field
            label="URL"
            value={editing.url}
            onChange={(value) =>
              setEditing((current) => ({ ...current, url: value }))
            }
            required
          />
          <Field
            label={t(locale, "order")}
            type="number"
            value={editing.sortOrder}
            onChange={(value) =>
              setEditing((current) => ({
                ...current,
                sortOrder: Number(value),
              }))
            }
          />
          <label className="checkbox">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(event) =>
                setEditing((current) => ({
                  ...current,
                  published: event.target.checked,
                }))
              }
            />
            {t(locale, "published")}
          </label>
        </div>
        {error && <Notice message={error} />}
        <div className="actions">
          <button>{t(locale, "save")}</button>
          {editing.id && (
            <button type="button" onClick={() => setConfirm(true)}>
              {t(locale, "delete")}
            </button>
          )}
        </div>
      </form>
      {confirm && (
        <Confirm
          locale={locale}
          id={editing.id}
          label={t(locale, "delete")}
          onCancel={() => setConfirm(false)}
          onConfirm={async () => {
            await request(`/social/${editing.id}`, {
              method: "DELETE",
              headers: { "X-Confirm-Social-Id": editing.id },
            });
            await refresh();
            setEditing({
              id: "",
              label: "",
              url: "",
              sortOrder: 0,
              published: false,
            });
          }}
        />
      )}
    </section>
  );
}
