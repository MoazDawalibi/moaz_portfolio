import type { Copy, Locale } from "../content/prototype";
import { ui } from '../content/public';
import type { Entry } from '../data/public-content.server';
export function AboutStudy({ copy, locale, expertise }: { copy: Copy; locale: Locale; expertise: readonly Entry[] }) {
  const labels = ui[locale];
  return (
    <section
      className={`about-study${expertise.length ? '' : ' no-expertise'}`}
      id="about"
      tabIndex={-1}
      aria-labelledby="about-title"
    >
      <div className="about-copy">
        <p className="eyebrow">{copy.aboutEyebrow}</p>
        <h2 id="about-title">
          {copy.aboutTitle.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p className="about-description">{copy.aboutCopy}</p>
      </div>
      <div className="study-caption">
        <p>{copy.aboutFoot}</p>
      </div>
      <div className="about-expertise">
        <p className="eyebrow">{labels.capabilities}</p>
        <ul>{expertise.map(item => <li key={item.key}>{item.title}</li>)}</ul>
        {expertise.length > 0 && <p className="expertise-tech"><span>{labels.technology}</span> {expertise.flatMap(item => item.data && typeof item.data === 'object' && 'technologies' in item.data && Array.isArray(item.data.technologies) ? item.data.technologies.filter((value): value is string => typeof value === 'string') : []).join(' · ')}</p>}
      </div>
    </section>
  );
}
