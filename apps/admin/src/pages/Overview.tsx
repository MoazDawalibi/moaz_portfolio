import { Link } from "react-router";
import { t } from "../i18n";
import type { Locale, ContentItem } from "../types";
import { date, Notice, useRemote } from "../ui";

type OverviewData = {
  publishedProjects: number;
  draftProjects: number;
  inquiries: number;
  newInquiries: number;
  reviewInquiries: number;
  recentActivity: { action: string; target: string; createdAt: string }[];
};
export function Overview({ locale }: { locale: Locale }) {
  const overview = useRemote<OverviewData>("/overview");
  const content = useRemote<{ items: ContentItem[] }>("/content/status");
  const metrics = overview.data
    ? ([
        [
          locale === "ar" ? "مشاريع منشورة" : "Published projects",
          overview.data.publishedProjects,
        ],
        [
          locale === "ar" ? "مسودات المشاريع" : "Project drafts",
          overview.data.draftProjects,
        ],
        [
          locale === "ar" ? "جميع الطلبات" : "Total inquiries",
          overview.data.inquiries,
        ],
        [
          locale === "ar" ? "طلبات جديدة" : "New inquiries",
          overview.data.newInquiries,
        ],
        [
          locale === "ar" ? "قيد المراجعة" : "Under review",
          overview.data.reviewInquiries,
        ],
      ] as const)
    : [];
  return (
    <div className="stack">
      {(overview.error || content.error) && (
        <Notice message={overview.error || content.error} />
      )}
      <div className="metric-strip">
        {metrics.map(([label, count], index) => (
          <div className="metric" key={label}>
            <small>
              {String(index + 1).padStart(2, "0")} / {label}
            </small>
            <strong>{count}</strong>
          </div>
        ))}
      </div>
      <div className="two-columns">
        <section className="panel">
          <div className="section-title">
            <h2>{t(locale, "contentStatus")}</h2>
            <span>{content.data?.items.length ?? 0} ITEMS</span>
          </div>
          {content.busy ? (
            <p>{t(locale, "loading")}</p>
          ) : content.data?.items.length ? (
            <div className="rows">
              {content.data.items.slice(0, 20).map((item) => (
                <div className="row" key={item.id}>
                  <div>
                    <small>
                      {item.kind} / {item.key}
                    </small>
                    <strong>
                      {item.revisions.find(
                        (revision) =>
                          revision.locale === locale &&
                          revision.state === "DRAFT",
                      )?.title ?? item.key}
                    </strong>
                  </div>
                  <span
                    className={
                      item.revisions.some(
                        (revision) =>
                          revision.locale === locale &&
                          revision.state === "PUBLISHED",
                      )
                        ? "state published"
                        : "state"
                    }
                  >
                    {item.revisions.some(
                      (revision) =>
                        revision.locale === locale &&
                        revision.state === "PUBLISHED",
                    )
                      ? t(locale, "published")
                      : t(locale, "draft")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">{t(locale, "empty")}</p>
          )}
        </section>
        <section className="panel">
          <div className="section-title">
            <h2>{t(locale, "activity")}</h2>
            <span>LAST 20</span>
          </div>
          {overview.busy ? (
            <p>{t(locale, "loading")}</p>
          ) : overview.data?.recentActivity.length ? (
            <div className="rows">
              {overview.data.recentActivity.map((item, index) => (
                <div className="row" key={`${item.target}-${index}`}>
                  <div>
                    <small>{date(item.createdAt, locale)}</small>
                    <strong>{item.action}</strong>
                  </div>
                  <code>{item.target.slice(0, 8)}</code>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">{t(locale, "empty")}</p>
          )}
        </section>
      </div>
      <div className="quiet-note">
        <span>↗</span>
        <p>{t(locale, "noAnalytics")}</p>
        <Link to={`/${locale}/inquiries`}>{t(locale, "inquiries")} →</Link>
      </div>
    </div>
  );
}
