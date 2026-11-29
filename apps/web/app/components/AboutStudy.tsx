import type { Copy } from "../content/prototype";
export function AboutStudy({ copy }: { copy: Copy }) {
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
    </section>
  );
}
