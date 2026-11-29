import { Link } from "react-router";
import type { Copy, Locale } from "../content/prototype";
export function Hero({ locale, copy }: { locale: Locale; copy: Copy }) {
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
              to={`/${locale}/preview/start-a-project`}
            >
              {copy.start}
            </Link>
            <Link className="text-link" to={`/${locale}/preview/projects`}>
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
        <picture>
          <source
            srcSet="/media/moaz-480.webp 480w, /media/moaz-800.webp 800w"
            type="image/webp"
            sizes="(max-width: 600px) 330px, (max-width: 1000px) 440px, 560px"
          />
          <img
            src="/media/moaz-800.webp"
            alt={copy.portraitAlt}
            width="800"
            height="1200"
            fetchPriority="high"
          />
        </picture>
      </figure>
      <a className="scroll-cue" href="#about">
        <span className="scroll-line" aria-hidden="true" />
        {copy.scroll}
      </a>
    </section>
  );
}
