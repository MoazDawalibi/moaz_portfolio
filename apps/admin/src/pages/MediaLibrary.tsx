import { useEffect, useState } from "react";
import { request, json } from "../api";
import { t } from "../i18n";
import type { Locale, Media } from "../types";
import { Confirm, date, Field, Notice, useRemote } from "../ui";

type Usage = {
  total: number;
  project: { projectId: string; state: string; locale: Locale }[];
  resume: { state: string; locale: Locale }[];
  content: { kind: string; key: string; state: string; locale: Locale }[];
};
export function MediaLibrary({ locale }: { locale: Locale }) {
  const {
    data,
    error: loadError,
    refresh,
  } = useRemote<{ media: Media[] }>("/media");
  const [selected, setSelected] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [replacement, setReplacement] = useState<File | null>(null);
  const [source, setSource] = useState("");
  const [scope, setScope] = useState("");
  const [altEn, setAltEn] = useState("");
  const [altAr, setAltAr] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const item = data?.media.find((row) => row.id === selected);
  const usage = useRemote<Usage>(
    selected ? `/media/${selected}/usage` : "/media",
  );
  const [previewUrl, setPreviewUrl] = useState("");
  useEffect(() => {
    if (!item || !item.mimeType.startsWith("image/")) return;
    let active = true;
    let url = "";
    request<Blob>(`/media/${item.id}/preview`)
      .then((blob) => {
        url = URL.createObjectURL(blob);
        if (active) setPreviewUrl(url);
        else URL.revokeObjectURL(url);
      })
      .catch(() => setPreviewUrl(""));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
      setPreviewUrl("");
    };
  }, [item?.id, item?.mimeType]);
  useEffect(() => {
    setSource(item?.rightsSource ?? "");
    setScope(item?.rightsScope ?? "");
    setAltEn(item?.altEn ?? "");
    setAltAr(item?.altAr ?? "");
    setError("");
    setMessage("");
  }, [item?.id]);
  async function action(run: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await run();
      setMessage(success);
      await refresh();
      await usage.refresh();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="stack">
      {loadError && <Notice message={loadError} />}
      <form
        className="panel upload-strip"
        onSubmit={(event) => {
          event.preventDefault();
          if (!file) return;
          void action(
            async () => {
              const body = new FormData();
              body.set("file", file);
              const result = await request<{ id: string }>("/media", {
                method: "POST",
                body,
              });
              setSelected(result.id);
              setFile(null);
            },
            locale === "ar"
              ? "رُفعت الصورة للمراجعة."
              : "Image uploaded for review.",
          );
        }}
      >
        <div>
          <p className="eyebrow">NEW ASSET / أَصل جديد</p>
          <h2>{t(locale, "upload")}</h2>
          <p className="muted small">
            PNG, JPEG or WebP · 10 MiB max · optimized to WebP
          </p>
        </div>
        <label className="file-picker">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            required
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          {file?.name ?? (locale === "ar" ? "اختيار ملف" : "Choose image")}
        </label>
        <button disabled={!file || busy}>{t(locale, "upload")} ↑</button>
      </form>
      <div className="split-workspace">
        <div className="media-index">
          {data?.media.map((row) => (
            <button
              key={row.id}
              className={
                selected === row.id ? "media-tile active" : "media-tile"
              }
              onClick={() => setSelected(row.id)}
            >
              <span className="media-glyph">
                {row.mimeType === "application/pdf" ? "PDF" : "IMG"}
              </span>
              <strong>{row.originalName}</strong>
              <small>
                {row.state} · {Math.round(row.byteSize / 1024)} KB
              </small>
            </button>
          ))}
        </div>
        <section className="panel media-detail">
          {item ? (
            <>
              <div className="section-title">
                <h2>{item.originalName}</h2>
                <span
                  className={
                    item.state === "PUBLISHED" ? "state published" : "state"
                  }
                >
                  {item.state}
                </span>
              </div>
              {previewUrl ? (
                <img
                  className="media-preview"
                  src={previewUrl}
                  alt={item.altEn ?? item.originalName}
                />
              ) : (
                <div className="media-preview placeholder">
                  {item.mimeType === "application/pdf" ? "PDF" : "IMAGE"}
                </div>
              )}
              <dl className="meta-list">
                <div>
                  <dt>ID</dt>
                  <dd>{item.id}</dd>
                </div>
                <div>
                  <dt>MIME</dt>
                  <dd>{item.mimeType}</dd>
                </div>
                <div>
                  <dt>{t(locale, "updated")}</dt>
                  <dd>{date(item.createdAt, locale)}</dd>
                </div>
              </dl>
              <div className="section-title">
                <h3>{locale === "ar" ? "الاستخدامات" : "Usage"}</h3>
                <span>{usage.data?.total ?? 0}</span>
              </div>
              {usage.data?.project?.map((row, index) => (
                <p className="usage" key={`p${index}`}>
                  PROJECT / {row.projectId.slice(0, 8)} · {row.locale} ·{" "}
                  {row.state}
                </p>
              ))}
              {usage.data?.content?.map((row, index) => (
                <p className="usage" key={`c${index}`}>
                  {row.kind} / {row.key} · {row.locale} · {row.state}
                </p>
              ))}
              {usage.data?.resume?.map((row, index) => (
                <p className="usage" key={`r${index}`}>
                  RÉSUMÉ / {row.locale} · {row.state}
                </p>
              ))}
              {usage.data?.total === 0 && (
                <p className="muted small">
                  {locale === "ar"
                    ? "غير مستخدم في أي محتوى."
                    : "Not referenced by content."}
                </p>
              )}
              {item.state === "READY" && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void action(
                      () =>
                        request(`/media/${item.id}/publish`, {
                          method: "POST",
                          body: json({ source, scope, altEn, altAr }),
                        }),
                      locale === "ar"
                        ? "نُشرت الصورة المعتمدة."
                        : "Approved image published.",
                    );
                  }}
                >
                  <div className="form-grid">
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
                    <Field
                      label={t(locale, "altEn")}
                      value={altEn}
                      onChange={setAltEn}
                      required
                    />
                    <Field
                      label={t(locale, "altAr")}
                      value={altAr}
                      onChange={setAltAr}
                      required
                    />
                  </div>
                  <button disabled={busy}>{t(locale, "publish")}</button>
                </form>
              )}
              <form
                className="replace-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!replacement) return;
                  void action(
                    async () => {
                      const body = new FormData();
                      body.set("file", replacement);
                      const result = await request<{ id: string }>(
                        `/media/${item.id}/replace`,
                        { method: "POST", body },
                      );
                      setSelected(result.id);
                      setReplacement(null);
                    },
                    locale === "ar"
                      ? "رُفعت نسخة جديدة للمراجعة؛ الأصل محفوظ."
                      : "Replacement uploaded for review; original retained.",
                  );
                }}
              >
                <label className="field">
                  <span>
                    {locale === "ar" ? "رفع بديل جديد" : "Upload replacement"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(event) =>
                      setReplacement(event.target.files?.[0] ?? null)
                    }
                  />
                </label>
                <button disabled={!replacement || busy}>
                  {locale === "ar" ? "رفع بديل" : "Upload replacement"}
                </button>
              </form>
              <button
                className="text-danger"
                disabled={
                  item.state === "PUBLISHED" || (usage.data?.total ?? 0) > 0
                }
                onClick={() => setConfirm(true)}
              >
                {t(locale, "delete")}
              </button>
              <p className="muted small">
                {locale === "ar"
                  ? "تُحتفظ بالأصول المنشورة أو المستخدمة. البديل أصل جديد يجب ربطه بالمحتوى يدويًا."
                  : "Published or used assets are retained. A replacement is a new asset to attach to drafts explicitly."}
              </p>
            </>
          ) : (
            <p className="muted">
              {locale === "ar"
                ? "اختر أصلًا لعرضه وإدارته."
                : "Select an asset to inspect and manage it."}
            </p>
          )}
        </section>
      </div>
      {error && <Notice message={error} />}{" "}
      {message && <Notice message={message} success />}
      {confirm && item && (
        <Confirm
          locale={locale}
          id={item.id}
          label={t(locale, "delete")}
          onCancel={() => setConfirm(false)}
          onConfirm={async () => {
            await request(`/media/${item.id}`, {
              method: "DELETE",
              headers: { "X-Confirm-Media-Id": item.id },
            });
            setSelected("");
            await refresh();
          }}
        />
      )}
    </div>
  );
}
