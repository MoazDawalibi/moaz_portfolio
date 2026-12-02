import { Link } from "react-router";
import type { Copy, Locale } from "../content/prototype";
export function Hero({ locale, copy, portraitUrl }: { locale: Locale; copy: Copy; portraitUrl: string | null }) {
  return (
    <section className="hero" id="home" aria-labelledby="hero-name">
      <div className="hero-copy">
        <p className="eyebrow discipline">{copy.discipline}</p>
        <h1 id="hero-name">
          <span>{copy.firstName}</span>
          <span>
            {copy.lastName}
            <span className="name-period" aria-hidden="true">
              .
            </span>
          </span>
        </h1>
        <div className="hero-detail">
          <p className="hero-role">{copy.role}</p>
          <p className="hero-introduction">{copy.introduction}</p>
          <div className="hero-actions">
            <Link
              className="button button-primary"
              to={`/${locale}/start-a-project`}
            >
              {copy.start}
            </Link>
            <Link className="text-link" to={`/${locale}/projects`}>
              {copy.explore}
            </Link>
          </div>
          <p className="founder-line">
            {copy.founder} <strong>{copy.company}</strong>
            <span>{copy.and}</span>
            <strong>{copy.academy}</strong>
          </p>
        </div>
      </div>
      <figure className="portrait">
        {portraitUrl ? <img src={portraitUrl} alt={copy.portraitAlt} width="800" height="1200" fetchPriority="high" /> : <img src="/media/portrait-silhouette.svg" alt="" width="800" height="1200" />}
      </figure>
      <a className="scroll-cue" href="#about">
        <span className="scroll-line" aria-hidden="true" />
        {copy.scroll}
      </a>
    </section>
  );
}
