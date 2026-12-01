import { useSearchParams, Link } from 'react-router';
import type { Route } from './+types/projects';
import { categoryNames, ui, type ProjectCategory } from '../content/public';
import { PublicShell } from '../components/PublicShell';
import { ProjectVisual } from '../components/ProjectVisual';
import { pageMeta, requireLocale } from './common';
import { developmentContentRepository } from '../data/public-content.server';

export async function loader({ params }: Route.LoaderArgs) { const locale = requireLocale(params.locale); return { locale, projects: await developmentContentRepository.projectList(locale) }; }
export function meta({ loaderData }: Route.MetaArgs) {
  const labels = ui[loaderData.locale];
  return pageMeta(loaderData.locale, `${labels.allProjects} — Moaz Dawalibi`, labels.projectsIntro, '/projects');
}
export default function Projects({ loaderData: { locale, projects } }: Route.ComponentProps) {
  const labels = ui[locale];
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const technology = params.get('technology') ?? '';
  const technologies = [...new Set(projects.flatMap(project => project.technologies))].sort();
  const filtered = projects.filter(project =>
    (!category || project.category === category) &&
    (!technology || project.technologies.includes(technology)) &&
    (!search || `${project.title[locale]} ${project.summary[locale]}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()))
  );
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  return <PublicShell locale={locale}>
    <div className="page-intro section-frame"><p className="eyebrow">{labels.allProjects}</p><h1>{labels.projectsLead}</h1><p>{labels.projectsIntro}</p></div>
    <section className="library section-frame" aria-label={labels.allProjects}>
      <div className="project-filters">
        <label>{labels.search}<input type="search" value={search} placeholder={labels.searchPlaceholder} onChange={event => update('q', event.target.value)} /></label>
        <label>{labels.category}<select value={category} onChange={event => update('category', event.target.value)}><option value="">{labels.allCategories}</option>{(Object.keys(categoryNames) as ProjectCategory[]).map(key => <option key={key} value={key}>{categoryNames[key][locale]}</option>)}</select></label>
        <label>{labels.technologyFilter}<select value={technology} onChange={event => update('technology', event.target.value)}><option value="">{labels.allTechnologies}</option>{technologies.map(item => <option key={item}>{item}</option>)}</select></label>
      </div>
      <p className="results-count" aria-live="polite">{filtered.length} {labels.results}</p>
      {filtered.length ? <div className="library-list">{filtered.map(project => <article className="library-item" key={project.id}>
        <Link to={`/${locale}/projects/${project.slug}`} className="library-art" aria-label={`${labels.viewProject}: ${project.title[locale]}`}><ProjectVisual project={project} locale={locale} /></Link>
        <div><p className="eyebrow">{categoryNames[project.category][locale]}{project.featured ? ` · ${labels.featured}` : ''}</p><h2><Link to={`/${locale}/projects/${project.slug}`}>{project.title[locale]}</Link></h2><p>{project.summary[locale]}</p><span className="technology-line">{project.technologies.join(' · ')}</span></div>
      </article>)}</div> : <div className="empty-state"><p>{labels.emptyProjects}</p><button type="button" className="text-link" onClick={() => setParams(new URLSearchParams())}>{labels.clearFilters}</button></div>}
    </section>
  </PublicShell>;
}
