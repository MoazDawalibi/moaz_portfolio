import type { Route } from './+types/home';
import { content, isLocale } from '../content/prototype';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { AboutStudy } from '../components/AboutStudy';
import { ParticleStage } from '../components/ParticleStage';
import { Monogram } from '../components/Monogram';
export function loader({ params }: Route.LoaderArgs) {
  if (!isLocale(params.locale)) throw new Response('Not found', { status: 404 });
  return { locale: params.locale, copy: content[params.locale] };
}
export function meta({ loaderData }: Route.MetaArgs) { return [{ title: loaderData.copy.title }, { name: 'description', content: loaderData.copy.description }]; }
export default function Home({ loaderData: { locale, copy } }: Route.ComponentProps) {
  return <><Header locale={locale} copy={copy} /><main id="main" tabIndex={-1}>
    <div className="experience"><ParticleStage copy={copy} /><Hero locale={locale} copy={copy} /><AboutStudy copy={copy} /></div>
  </main><footer className="prototype-footer"><Monogram /><p>{copy.prototype}<span>{copy.prototypeNote}</span></p><span className="footer-signature" aria-hidden="true">MD — 2026</span></footer></>;
}
