import type { Copy, Locale } from "../content/prototype";
import { ui } from '../content/public';
export function AboutStudy({ copy, locale }: { copy: Copy; locale: Locale }) {
  const labels = ui[locale];
  return (
    <section
      className="about-study"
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
        <ul>{labels.capabilityItems.map(item => <li key={item}>{item}</li>)}</ul>
        <p className="expertise-tech"><span>{labels.technology}</span> React · TypeScript · Express · PostgreSQL · Git</p>
      </div>
    </section>
  );
}
