import { Link } from 'react-router';
import { ui, type JourneyMilestone, type Project } from '../content/public';
import type { Locale } from '../content/prototype';
import { ProjectVisual } from './ProjectVisual';
import type { Entry } from '../data/public-content.server';

export function SelectedWork({ locale, projects, slot }: { locale: Locale; projects: readonly Project[]; slot?: Entry }) {
  const labels = ui[locale];
  return <section id="selected-work" className="selected-work section-frame" aria-labelledby="selected-title">
    <div className="section-heading"><p className="eyebrow">{labels.selected}</p><h2 id="selected-title">{slot?.title || labels.selectedHeading}</h2><p>{slot?.body || slot?.summary || labels.selectedIntro}</p></div>
    <div className="featured-list">
      {projects.filter(project => project.featured).map((project, index) => <article className={`feature feature-${index + 1}`} key={project.id}>
        <Link className="feature-art" to={`/${locale}/projects/${project.slug}`} aria-label={`${labels.viewProject}: ${project.title[locale]}`}><ProjectVisual project={project} locale={locale} /></Link>
        <div className="feature-copy"><span className="feature-index">0{index + 1} / {project.category.toUpperCase()}</span><h3>{project.title[locale]}</h3><p>{project.summary[locale]}</p><p className="feature-value">{project.value[locale]}</p><p className="feature-attribution">{project.attribution[locale]}</p><span className="technology-line">{project.technologies.join(' · ')}</span><Link className="text-link" to={`/${locale}/projects/${project.slug}`}>{labels.viewProject}</Link></div>
      </article>)}
    </div>
    <Link className="outline-link" to={`/${locale}/projects`}>{labels.viewAll}</Link>
  </section>;
}

export function BeyondDevelopment({ locale, slot, basma, academy }: { locale: Locale; slot?: Entry; basma?: Entry; academy?: Entry }) {
  const labels = ui[locale];
  const copy = locale === 'ar' ? { company: 'بصمة', academy: 'أكاديمية بصمة' } : { company: 'BASMA', academy: 'BASMA Academy' };
  return <section id="beyond" className="beyond section-frame" aria-labelledby="beyond-title">
    <p className="eyebrow">{labels.beyond}</p>
    <h2 id="beyond-title">{slot?.title || labels.beyondHeading}</h2>
    {(slot?.body || slot?.summary) && <p>{slot.body || slot.summary}</p>}
    {basma && <div className="initiative initiative-company"><span className="initiative-line" /><div><p className="initiative-role">{labels.founder}</p><h3>{basma.title || copy.company}</h3></div><p>{basma.body || basma.summary}</p><strong>Custom × Template</strong></div>}
    {academy && <div className="initiative initiative-academy"><span className="initiative-line" /><div><p className="initiative-role">{labels.founder}</p><h3>{academy.title || copy.academy}</h3></div><p>{academy.body || academy.summary}</p><span className="academy-mark" aria-hidden="true">A</span></div>}
  </section>;
}

export function Journey({ locale, milestones, slot }: { locale: Locale; milestones: readonly JourneyMilestone[]; slot?: Entry }) {
  const labels = ui[locale];
  return <section id="journey" className="journey section-frame" aria-labelledby="journey-title">
    <div className="journey-intro"><p className="eyebrow">{labels.journey}</p><h2 id="journey-title">{slot?.title || labels.journeyHeading}</h2><p>{slot?.body || slot?.summary || labels.journeyNote}</p><Link className="text-link" to={`/${locale}/resume`}>{labels.resume}</Link></div>
    <ol className="milestone-list">{milestones.map((item, index) => <li key={item.id}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{item.title[locale]}</h3><p>{item.description[locale]}</p></div></li>)}</ol>
  </section>;
}

export function WorkTogether({ locale, slot }: { locale: Locale; slot?: Entry }) {
  const labels = ui[locale];
  const start = locale === 'ar' ? 'لنبدأ مشروعك' : 'Start a Project';
  return <section id="contact" className="work-together section-frame" aria-labelledby="contact-title">
    <p className="eyebrow">{labels.contact}</p><h2 id="contact-title">{slot?.title || labels.contactHeading}</h2>
    <p>{slot?.body || slot?.summary || labels.contactText}</p><p className="category-line">{labels.categories}</p>
    <Link className="button button-primary" to={`/${locale}/start-a-project`}>{start}</Link>
  </section>;
}
