import { Link } from 'react-router';
import type { Route } from './+types/project';
import { categoryNames, ui } from '../content/public';
import { PublicShell } from '../components/PublicShell';
import { ProjectVisual } from '../components/ProjectVisual';
import { pageMeta, requireLocale } from './common';
import { publicContentRepository } from '../data/public-content.server';

export async function loader({ params }: Route.LoaderArgs) {
  const locale = requireLocale(params.locale);
  const project = await publicContentRepository.projectBySlug(locale, params.slug ?? '');
  if (!project) throw new Response('Not found', { status: 404 });
  const related = (await publicContentRepository.projectList(locale)).filter(item => item.id !== project.id && item.category === project.category).slice(0, 2);
  const other = locale === 'en' ? 'ar' : 'en';
  const translation = (await publicContentRepository.projectList(other)).find(item => item.id === project.id);
  const alternatePath = translation ? `/${other}/projects/${translation.slug}` : `/${other}/projects`;
  const translationPath = translation ? alternatePath : null;
  return { locale, project, related, alternatePath, translationPath };
}
export function meta({ loaderData }: Route.MetaArgs) {
  return pageMeta(loaderData.locale, `${loaderData.project.title[loaderData.locale]} — Moaz Dawalibi`, loaderData.project.summary[loaderData.locale], `/projects/${loaderData.project.slug}`);
}
export default function ProjectDetail({ loaderData: { locale, project, related, alternatePath } }: Route.ComponentProps) {
  const labels = ui[locale];
  return <PublicShell locale={locale} alternatePath={alternatePath}>
    <article className="project-detail section-frame">
      <Link className="text-link" to={`/${locale}/projects`}>{labels.backToProjects}</Link>
      <header className="detail-header"><p className="eyebrow">{categoryNames[project.category][locale]} / {labels.projectStatus}</p><h1>{project.title[locale]}</h1><p>{project.summary[locale]}</p></header>
      <div className="detail-art"><ProjectVisual project={project} locale={locale} priority /></div>
      <div className="detail-body"><div className="detail-main">
        <section><h2>{labels.projectOverview}</h2><p>{project.overview[locale]}</p></section>
        {project.challenge && <section><h2>{labels.projectChallenge}</h2><p>{project.challenge[locale]}</p></section>}
        {project.solution && <section><h2>{labels.projectSolution}</h2><p>{project.solution[locale]}</p></section>}
        {project.features?.length && <section><h2>{labels.projectFeatures}</h2><ul>{project.features.map(item => <li key={item.en}>{item[locale]}</li>)}</ul></section>}
        {project.outcome && <section><h2>{labels.projectOutcome}</h2><p>{project.outcome[locale]}</p></section>}
      </div><aside className="detail-aside">
        <div><h2>{labels.projectValue}</h2><p>{project.value[locale]}</p></div>
        <div><h2>{labels.projectRole}</h2><p>{project.attribution[locale]}</p></div>
        <div><h2>{labels.projectTechnology}</h2><p>{project.technologies.join(' · ')}</p></div>
        {project.externalUrl && <a className="text-link" href={project.externalUrl} rel="noopener noreferrer" target="_blank">{locale === 'ar' ? 'زيارة المشروع' : 'Visit project'}</a>}
      </aside></div>
      {related.length > 0 && <section className="related-work"><h2>{labels.related}</h2>{related.map(item => <Link key={item.id} to={`/${locale}/projects/${item.slug}`}>{item.title[locale]}</Link>)}</section>}
      <div className="detail-cta"><p>{labels.contactHeading}</p><Link className="button button-primary" to={`/${locale}/start-a-project`}>{locale === 'ar' ? 'لنبدأ مشروعك' : 'Start a Project'}</Link></div>
    </article>
  </PublicShell>;
}
