import { Link } from 'react-router';
import type { Route } from './+types/preview';
import { content, isLocale } from '../content/prototype';
import { Header } from '../components/Header';
import { Monogram } from '../components/Monogram';
export function loader({ params }: Route.LoaderArgs) {
  if (!isLocale(params.locale)) throw new Response('Not found', { status: 404 });
  const copy = content[params.locale];
  const destinations: Record<string, { title: string; body: string }> = {
    'start-a-project': { title: copy.previewTitle, body: copy.previewBody },
    projects: { title: copy.projectTitle, body: copy.projectBody },
    journey: { title: copy.journeyTitle, body: copy.journeyBody },
    contact: { title: copy.contactTitle, body: copy.contactBody },
  };
  const destination = destinations[params.destination ?? ''];
  if (!destination) throw new Response('Not found', { status: 404 });
  return { locale: params.locale, copy, destination };
}
export function meta({ loaderData }: Route.MetaArgs) { return [{ title: `${loaderData.destination.title} — ${loaderData.copy.name}` }, { name: 'description', content: loaderData.destination.body }]; }
export default function Preview({ loaderData: { locale, copy, destination } }: Route.ComponentProps) {
  return <><Header locale={locale} copy={copy} /><main id="main" className="preview-page" tabIndex={-1}><p className="eyebrow">{copy.previewLabel}</p><h1>{destination.title}</h1><p>{destination.body}</p><Link className="button button-primary" to={`/${locale}`}>{copy.back}</Link><Monogram className="preview-mark" /></main></>;
}
