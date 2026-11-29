import type { Copy } from '../content/prototype';
export function AboutStudy({ copy }: { copy: Copy }) {
  return <section className="about-study" id="about" tabIndex={-1} aria-labelledby="about-title">
    <div className="about-copy"><p className="eyebrow">{copy.aboutEyebrow}</p>
      <h2 id="about-title">{copy.aboutTitle.map((line) => <span key={line}>{line}</span>)}</h2>
      <p className="about-description">{copy.aboutCopy}</p><p className="about-foot">{copy.aboutFoot}</p>
    </div>
    <div className="study-caption"><p className="eyebrow">{copy.study}</p><p>{copy.studyCopy}</p><ul className="path-labels"><li>{copy.interface}</li><li>{copy.application}</li><li>{copy.data}</li></ul></div>
  </section>;
}
