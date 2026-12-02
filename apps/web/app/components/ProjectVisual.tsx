import type { Project } from '../content/public';
import type { Locale } from '../content/prototype';

// Deliberately conceptual product drawings until screenshots are cleared.
export function ProjectVisual({ project, locale, priority = false }: { project: Project; locale: Locale; priority?: boolean }) {
  if (project.media.kind === 'image' && project.media.src && project.media.alt) {
    return <img className="project-image" src={project.media.src} alt={project.media.alt[locale]} width="1200" height="800" decoding="async" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} />;
  }
  return <div className={`project-visual visual-${project.id}`} role="img" aria-label={locale === 'ar' ? 'رسم مفاهيمي للمنتج، وليس لقطة شاشة' : 'Conceptual product diagram; not a screenshot'}>
    {project.id === 'templates-platform' && <div className="diagram-platform"><div className="diagram-topline"><i /><i /><i /></div><div className="diagram-banner" /><div className="diagram-columns"><i /><i /><i /></div><div className="diagram-config"><b>01</b><b>02</b><b>03</b></div></div>}
    {project.id === 'study-mate' && <div className="diagram-study"><span className="study-rule" /><b>STUDY<br />MATE</b><div><i /><i /><i /></div></div>}
    {project.id === 'basma-website' && <div className="diagram-basma"><span>BASMA</span><i /><p>Custom × Template</p></div>}
    {project.id === 'dayflow' && <div className="diagram-dayflow"><span>DAYFLOW</span><div><i /><i /><i /></div></div>}
    {!['templates-platform', 'study-mate', 'basma-website', 'dayflow'].includes(project.id) && <div className="diagram-generic"><span>{project.title[locale]}</span></div>}
  </div>;
}
