import { Link } from 'react-router';
import type { Route } from './+types/resume';
import { ui } from '../content/public';
import { PublicShell } from '../components/PublicShell';
import { pageMeta, requireLocale } from './common';
import { developmentContentRepository } from '../data/public-content.server';

export async function loader({ params }: Route.LoaderArgs) { const locale = requireLocale(params.locale); return { locale, ...await developmentContentRepository.resume(locale) }; }
export function meta({ loaderData }: Route.MetaArgs) { const labels = ui[loaderData.locale]; return pageMeta(loaderData.locale, `${labels.resume} — Moaz Dawalibi`, labels.resumeIntro, '/resume'); }
export default function Resume({ loaderData: { locale, projects, milestones } }: Route.ComponentProps) {
  const labels = ui[locale];
  const education = milestones.find(item => item.id === 'education');
  return <PublicShell locale={locale}><article className="resume-page section-frame">
    <header className="resume-header"><p className="eyebrow">{labels.resume}</p><h1>{labels.resumeHeading}</h1><p>{labels.resumeIntro}</p><button type="button" className="button" onClick={() => window.print()}>{labels.resumePrint}</button><p className="resume-note">{labels.resumePdf}</p></header>
    <div className="resume-columns"><div>
      <section><h2>{labels.resumeSummary}</h2><p>{labels.resumeIntro}</p></section>
      <section><h2>{labels.resumeExperience}</h2><p>{locale === 'ar' ? 'خبرة موثّقة في تطوير الويب والواجهات والأنظمة. تحتاج المسميات الوظيفية والفترات الحالية إلى مراجعة قبل النشر.' : 'Documented experience in web, interface and systems work. Current role titles and periods need review before publication.'}</p></section>
      <section><h2>{labels.resumeEnterprise}</h2><ul>{milestones.filter(item => item.id === 'basma' || item.id === 'academy').map(item => <li key={item.id}><strong>{item.title[locale]}</strong><p>{item.description[locale]}</p></li>)}</ul></section>
      <section><h2>{labels.resumeProjects}</h2><ul>{projects.filter(item => item.featured).map(item => <li key={item.id}><Link to={`/${locale}/projects/${item.slug}`}>{item.title[locale]}</Link></li>)}</ul></section>
    </div><div>
      {education && <section><h2>{labels.resumeEducation}</h2><p>{education.title[locale]}</p><p>{education.description[locale]}</p></section>}
      <section><h2>{labels.resumeSkills}</h2><p>React · TypeScript · JavaScript · Express · PostgreSQL · Git</p><p>{locale === 'ar' ? 'تطوير تطبيقات الويب، الأنظمة المخصصة، تصميم قواعد البيانات، النشر.' : 'Web applications, custom systems, database design and deployment.'}</p></section>
      <section><h2>{labels.resumeLanguages}</h2><p>{locale === 'ar' ? 'العربية والإنجليزية — مستوى الإتقان بانتظار التأكيد.' : 'Arabic and English — proficiency wording awaits confirmation.'}</p></section>
      <p className="resume-note">{labels.resumeReview}</p>
    </div></div>
  </article></PublicShell>;
}
