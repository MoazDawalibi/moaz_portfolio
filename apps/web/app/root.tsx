import { Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse, useLocation, useMatches, useRouteError, useRouteLoaderData } from 'react-router';
import type { ReactNode } from 'react';
import { content } from './content/prototype';
import '@fontsource-variable/geist';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import './styles/tokens.css';
import './styles/global.css';
import './styles/phase2.css';
import { apiGet } from './data/public-content.server';
import { indexableSiteUrl } from './seo.server';

export type PublishedSettings = { links: { label: string; url: string }[]; settings: { locale: string; data: { siteUrl?: string; contactEmail?: string; contactPhone?: string; privacyText?: string } }[] };
export async function loader() {
  const siteUrl = indexableSiteUrl()?.origin ?? null;
  try { return { ...(await apiGet<PublishedSettings>('/v1/public/settings') ?? { links: [], settings: [] }), siteUrl }; }
  catch { return { links: [], settings: [], siteUrl }; }
}

export function Layout({ children }: { children: ReactNode }) {
  const pathname = useLocation().pathname;
  const published = useRouteLoaderData<typeof loader>('root');
  const matches = useMatches();
  const locale = pathname.split('/')[1] === 'ar' ? 'ar' : 'en';
  const suffix = pathname.replace(/^\/(en|ar)(?=\/|$)/, '');
  const siteUrl = published?.siteUrl;
  const project = matches.find(match => match.id === 'routes/project')?.loaderData;
  const translatedPath = project && typeof project === 'object' && 'translationPath' in project ? project.translationPath : undefined;
  const other = locale === 'en' ? 'ar' : 'en';
  const alternatePath = suffix.startsWith('/projects/') ? translatedPath : `/${other}${suffix}`;
  const canonical = siteUrl ? new URL(pathname, siteUrl).toString() : undefined;
  const alternate = siteUrl && typeof alternatePath === 'string' ? new URL(alternatePath, siteUrl).toString() : undefined;
  const personData = siteUrl && (pathname === '/en' || pathname === '/ar') ? JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Person', name: 'Moaz Dawalibi', url: new URL(`/${locale}`, siteUrl).toString(), image: new URL('/identity/social-card.png', siteUrl).toString(), jobTitle: 'Software developer', description: 'Founder of BASMA and BASMA Academy' },
    { '@type': 'WebSite', name: 'Moaz Dawalibi', url: siteUrl, inLanguage: ['en', 'ar'] },
  ] }).replaceAll('<', String.fromCharCode(92) + 'u003c') : null;
  return <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
    <head><meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#050507" /><meta name="robots" content={siteUrl ? 'index, follow' : 'noindex, nofollow'} />
      <link rel="icon" type="image/svg+xml" href="/identity/md-favicon.svg" /><Meta /><Links />
      {canonical && <link rel="canonical" href={canonical} />}
      {canonical && <meta property="og:url" content={canonical} />}
      {siteUrl && <meta property="og:image" content={new URL('/identity/social-card.png', siteUrl).toString()} />}
      {siteUrl && <meta property="og:image:alt" content="Moaz Dawalibi MD monogram" />}
      {canonical && <link rel="alternate" hrefLang={locale} href={canonical} />}
      {alternate && <link rel="alternate" hrefLang={other} href={alternate} />}
      {personData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personData }} />}
    </head><body><noscript><style>{'.menu-toggle {display:none!important} @media(max-width:850px){.site-header{height:auto;min-height:84px;flex-wrap:wrap;padding-block:16px}.navigation{display:flex;order:3;flex-basis:100%;flex-wrap:wrap;gap:8px 24px}.navigation a{padding-block:8px}.header-actions{margin-inline-start:auto}}'}</style></noscript>{children}<ScrollRestoration /><Scripts /></body>
  </html>;
}
export default function Root() { return <Outlet />; }
export function ErrorBoundary() {
  const error = useRouteError();
  const locale = useLocation().pathname.startsWith('/ar') ? 'ar' : 'en';
  const copy = content[locale];
  return <main className="error-page"><p className="eyebrow">{copy.errorLabel}</p>
    <h1>{isRouteErrorResponse(error) && error.status === 404 ? copy.notFound : copy.error}</h1>
    <p>{copy.errorHelp}</p><a className="button button-primary" href={`/${locale}`}>{copy.back}</a>
  </main>;
}
