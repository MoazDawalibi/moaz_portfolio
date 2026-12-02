import { useState } from "react";
import { download, json, request } from "../api";
import { t } from "../i18n";
import type { Inquiry, InquirySummary, Locale } from "../types";
import { date, Field, Notice, Select, TextArea, useRemote } from "../ui";

const statuses = [
  "NEW",
  "UNDER_REVIEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "ACCEPTED",
  "REJECTED",
  "ARCHIVED",
] as const;
const statusNames: Record<Locale, Record<string, string>> = {
  en: {
    NEW: "New",
    UNDER_REVIEW: "Under review",
    CONTACTED: "Contacted",
    IN_DISCUSSION: "In discussion",
    ACCEPTED: "Accepted",
    REJECTED: "Rejected",
    ARCHIVED: "Archived",
  },
  ar: {
    NEW: "جديد",
    UNDER_REVIEW: "قيد المراجعة",
    CONTACTED: "تم التواصل",
    IN_DISCUSSION: "قيد النقاش",
    ACCEPTED: "مقبول",
    REJECTED: "مرفوض",
    ARCHIVED: "مؤرشف",
  },
};
export function Inquiries({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const [applied, setApplied] = useState("");
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState("");
  const params = new URLSearchParams({ page: String(page), sort });
  if (applied) params.set("q", applied);
  if (filter) params.set("status", filter);
  const list = useRemote<{
    inquiries: InquirySummary[];
    total: number;
    pageSize: number;
  }>(`/inquiries/search?${params}`);
  return (
    <div className="stack">
      <form
        className="filterbar"
        onSubmit={(event) => {
          event.preventDefault();
          setApplied(query);
          setPage(1);
        }}
      >
        <Field label={t(locale, "search")} value={query} onChange={setQuery} />
        <Select
          label={t(locale, "status")}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          options={[
            { value: "", label: locale === "ar" ? "الكل" : "All" },
            ...statuses.map((value) => ({
              value,
              label: statusNames[locale][value] ?? value,
            })),
          ]}
        />
        <Select
          label={locale === "ar" ? "الترتيب" : "Sort"}
          value={sort}
          onChange={(value) => {
            setSort(value);
            setPage(1);
          }}
          options={[
            { value: "newest", label: locale === "ar" ? "الأحدث" : "Newest" },
            { value: "oldest", label: locale === "ar" ? "الأقدم" : "Oldest" },
            {
              value: "updated",
              label: locale === "ar" ? "آخر تحديث" : "Last updated",
            },
          ]}
        />
        <button>{t(locale, "search")}</button>
        <button
          type="button"
          onClick={() => void download("/inquiries.csv", "inquiries.csv")}
        >
          {t(locale, "export")} ↗
        </button>
      </form>
      {list.error && <Notice message={list.error} />}
      <div className="split-workspace">
        <section className="panel inquiries-list">
          <div className="section-title">
            <h2>{t(locale, "inquiries")}</h2>
            <span>{list.data?.total ?? 0} TOTAL</span>
          </div>
          {list.busy ? (
            <p>{t(locale, "loading")}</p>
          ) : list.data?.inquiries.length ? (
            <div className="rows">
              {list.data.inquiries.map((item) => (
                <button
                  className={
                    selected === item.id ? "inquiry-row active" : "inquiry-row"
                  }
                  key={item.id}
                  onClick={() => setSelected(item.id)}
                >
                  <span>
                    <small>
                      {item.reference} · {date(item.createdAt, locale)}
                    </small>
                    <strong>{item.title}</strong>
                    <em>
                      {item.fullName} · {item.email}
                    </em>
                  </span>
                  <b className="state">
                    {statusNames[locale][item.status] ?? item.status}
                  </b>
                </button>
              ))}
            </div>
          ) : (
            <p className="muted">{t(locale, "empty")}</p>
          )}
          <div className="pager">
            <button
              disabled={page === 1}
              onClick={() => setPage((current) => current - 1)}
            >
              ←
            </button>
            <span>
              {page} / {Math.max(1, Math.ceil((list.data?.total ?? 0) / 50))}
            </span>
            <button
              disabled={page * 50 >= (list.data?.total ?? 0)}
              onClick={() => setPage((current) => current + 1)}
            >
              →
            </button>
          </div>
        </section>
        <section>
          {selected ? (
            <InquiryDetail
              key={selected}
              id={selected}
              locale={locale}
              onChange={() => void list.refresh()}
            />
          ) : (
            <div className="panel select-prompt">
              <span>↖</span>
              <p>
                {locale === "ar"
                  ? "اختر طلبًا لعرض تفاصيله وسجل حالاته."
                  : "Select an inquiry to read its details and status history."}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
function InquiryDetail({
  id,
  locale,
  onChange,
}: {
  id: string;
  locale: Locale;
  onChange: () => void;
}) {
  const {
    data,
    error: loadError,
    refresh,
  } = useRemote<{ inquiry: Inquiry }>(`/inquiries/${id}`);
  const inquiry = data?.inquiry;
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function action(run: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await run();
      await refresh();
      onChange();
      setMessage(success);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  if (loadError) return <Notice message={loadError} />;
  if (!inquiry) return <div className="panel">{t(locale, "loading")}</div>;
  const detail: [string, string | null][] = [
    [locale === "ar" ? "الاسم" : "Name", inquiry.fullName],
    [t(locale, "email"), inquiry.email],
    [locale === "ar" ? "الشركة" : "Company", inquiry.company],
    [locale === "ar" ? "الهاتف" : "Phone", inquiry.phone],
    [
      locale === "ar" ? "وسيلة التواصل" : "Contact method",
      inquiry.contactMethod,
    ],
    [locale === "ar" ? "الفئة" : "Category", inquiry.category],
    [locale === "ar" ? "الميزانية" : "Budget", inquiry.budget],
    [locale === "ar" ? "الجدول الزمني" : "Timeline", inquiry.timeline],
    [locale === "ar" ? "الخدمات" : "Services", inquiry.services.join(", ")],
    [locale === "ar" ? "الوصف" : "Description", inquiry.description],
    [locale === "ar" ? "الهدف" : "Objective", inquiry.objective],
    [locale === "ar" ? "المتطلبات" : "Requirements", inquiry.requirements],
    [
      locale === "ar" ? "الرابط المرجعي" : "Reference URL",
      inquiry.referenceUrl,
    ],
  ];
  return (
    <div className="stack">
      <article className="panel detail">
        <div className="section-title">
          <h2>{inquiry.reference}</h2>
          <span>{date(inquiry.createdAt, locale)}</span>
        </div>
        <h3>{inquiry.title}</h3>
        <span className="state published">
          {statusNames[locale][inquiry.status] ?? inquiry.status}
        </span>
        <dl>
          {detail
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
        <div className="section-title">
          <h3>{locale === "ar" ? "المرفقات الخاصة" : "Private attachments"}</h3>
          <span>{inquiry.attachments.length}</span>
        </div>
        {inquiry.attachments.map((item) => (
          <button
            className="attachment"
            key={item.id}
            onClick={() =>
              void download(`/attachments/${item.id}`, item.originalName)
            }
          >
            {item.originalName}{" "}
            <small>{Math.round(item.byteSize / 1024)} KB</small> ↓
          </button>
        ))}
      </article>
      <section className="panel">
        <div className="section-title">
          <h3>{t(locale, "status")}</h3>
        </div>
        <div className="actions">
          <Select
            label={t(locale, "status")}
            value={status || inquiry.status}
            onChange={setStatus}
            options={statuses.map((value) => ({
              value,
              label: statusNames[locale][value] ?? value,
            }))}
          />
          <button
            disabled={busy || (status || inquiry.status) === inquiry.status}
            onClick={() =>
              void action(
                () =>
                  request(`/inquiries/${id}/status`, {
                    method: "POST",
                    body: json({ status: status || inquiry.status }),
                  }),
                locale === "ar" ? "تغيرت الحالة." : "Status updated.",
              )
            }
          >
            {t(locale, "save")}
          </button>
          <button
            disabled={busy || inquiry.status === "ARCHIVED"}
            onClick={() =>
              void action(
                () => request(`/inquiries/${id}/archive`, { method: "POST" }),
                locale === "ar" ? "أُرشف الطلب." : "Inquiry archived.",
              )
            }
          >
            {t(locale, "archive")}
          </button>
        </div>
        <div className="history">
          {inquiry.history.map((item) => (
            <p key={item.id}>
              <time>{date(item.createdAt, locale)}</time>
              <strong>
                {item.from
                  ? `${statusNames[locale][item.from] ?? item.from} → `
                  : ""}
                {statusNames[locale][item.to] ?? item.to}
              </strong>
            </p>
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="section-title">
          <h3>{locale === "ar" ? "الملاحظات الداخلية" : "Internal notes"}</h3>
          <span>{inquiry.notes.length}</span>
        </div>
        <div className="history">
          {inquiry.notes.map((item) => (
            <p key={item.id}>
              <time>{date(item.createdAt, locale)}</time>
              <strong>{item.body}</strong>
            </p>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void action(
              async () => {
                await request(`/inquiries/${id}/notes`, {
                  method: "POST",
                  body: json({ body: note }),
                });
                setNote("");
              },
              locale === "ar" ? "حُفظت الملاحظة." : "Note saved.",
            );
          }}
        >
          <TextArea label={t(locale, "note")} value={note} onChange={setNote} />
          <button disabled={!note.trim() || busy}>
            {t(locale, "addNote")}
          </button>
        </form>
      </section>
      {error && <Notice message={error} />}{" "}
      {message && <Notice message={message} success />}
      <p className="muted small">
        {locale === "ar"
          ? "حذف بيانات الطلبات معلّق حتى اعتماد سياسة الاحتفاظ ومراجعة الهدف المحدد. الأرشفة متاحة الآن."
          : "Inquiry deletion is held until retention and exact-target review are approved. Archive is available now."}
      </p>
    </div>
  );
}
