import { Link } from 'react-router';
import type { Route } from './+types/resume';
import { ui } from '../content/public';
import { PublicShell } from '../components/PublicShell';
import { pageMeta, requireLocale } from './common';
import { publicContentRepository, type Entry } from '../data/public-content.server';

export async function loader({ params }: Route.LoaderArgs) { const locale = requireLocale(params.locale); return { locale, ...await publicContentRepository.resume(locale) }; }
export function meta({ loaderData }: Route.MetaArgs) { const labels = ui[loaderData.locale]; return pageMeta(loaderData.locale, `${labels.resume} — Moaz Dawalibi`, labels.resumeIntro, '/resume'); }
function ItemList({ items }: { items: readonly Entry[] }) {
  return items.length > 0 && <ul>{items.map(item => <li key={item.key}><strong>{item.title}</strong>{item.summary && <p>{item.summary}</p>}{item.body && <p>{item.body}</p>}</li>)}</ul>;
}
export default function Resume({ loaderData: { locale, projects, items, pdfUrl } }: Route.ComponentProps) {
  const labels = ui[locale];
  const group = (kind: string) => items.filter(item => item.kind === kind);
  const summary = group('RESUME_SUMMARY')[0];
  return <PublicShell locale={locale}><article className="resume-page section-frame">
    <header className="resume-header"><p className="eyebrow">{labels.resume}</p><h1>{summary?.title || labels.resumeHeading}</h1>{summary?.body && <p>{summary.body}</p>}<button type="button" className="button" onClick={() => window.print()}>{labels.resumePrint}</button>{pdfUrl && <a className="button" href={pdfUrl} download>{locale === 'ar' ? 'تنزيل السيرة الذاتية PDF' : 'Download résumé PDF'}</a>}</header>
    <div className="resume-columns"><div>
      {group('RESUME_EXPERIENCE').length > 0 && <section><h2>{labels.resumeExperience}</h2><ItemList items={group('RESUME_EXPERIENCE')} /></section>}
      {group('RESUME_PROJECT').length > 0 && <section><h2>{labels.resumeProjects}</h2><ItemList items={group('RESUME_PROJECT')} /></section>}
      {projects.some(item => item.featured) && <section><h2>{labels.selected}</h2><ul>{projects.filter(item => item.featured).map(item => <li key={item.id}><Link to={`/${locale}/projects/${item.slug}`}>{item.title[locale]}</Link></li>)}</ul></section>}
    </div><div>
      {group('RESUME_EDUCATION').length > 0 && <section><h2>{labels.resumeEducation}</h2><ItemList items={group('RESUME_EDUCATION')} /></section>}
      {group('RESUME_CERTIFICATION').length > 0 && <section><h2>{locale === 'ar' ? 'الشهادات' : 'Certifications'}</h2><ItemList items={group('RESUME_CERTIFICATION')} /></section>}
      {group('RESUME_SKILL').length > 0 && <section><h2>{labels.resumeSkills}</h2><ItemList items={group('RESUME_SKILL')} /></section>}
      {group('RESUME_LANGUAGE').length > 0 && <section><h2>{labels.resumeLanguages}</h2><ItemList items={group('RESUME_LANGUAGE')} /></section>}
    </div></div>
  </article></PublicShell>;
}
