import type { Route } from './+types/privacy';
import { ui } from '../content/public';
import { PublicShell } from '../components/PublicShell';
import { pageMeta, requireLocale } from './common';
import { useRouteLoaderData } from 'react-router';
import type { loader as rootLoader } from '../root';

export function loader({ params }: Route.LoaderArgs) { return { locale: requireLocale(params.locale) }; }
export function meta({ loaderData }: Route.MetaArgs) { const labels = ui[loaderData.locale]; return pageMeta(loaderData.locale, `${labels.privacy} — Moaz Dawalibi`, labels.privacyIntro, '/privacy'); }
export default function Privacy({ loaderData: { locale } }: Route.ComponentProps) {
  const labels = ui[locale];
  const published = useRouteLoaderData<typeof rootLoader>('root');
  const text = published?.settings.find(item => item.locale === locale)?.data.privacyText;
  return <PublicShell locale={locale}><article className="privacy-page section-frame"><p className="eyebrow">{labels.privacy}</p><h1>{labels.privacyHeading}</h1>{text ? <p>{text}</p> : <><p>{labels.privacyIntro}</p>{labels.privacySections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}</>}</article></PublicShell>;
}
