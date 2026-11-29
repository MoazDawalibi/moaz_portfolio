import { Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse, useLocation, useRouteError } from 'react-router';
import type { ReactNode } from 'react';
import { content } from './content/prototype';
import '@fontsource-variable/geist';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import './styles/tokens.css';
import './styles/global.css';

export function Layout({ children }: { children: ReactNode }) {
  const locale = useLocation().pathname.split('/')[1] === 'ar' ? 'ar' : 'en';
  return <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
    <head><meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#050507" /><meta name="robots" content="noindex, nofollow" />
      <link rel="icon" type="image/svg+xml" href="/identity/md-favicon.svg" /><Meta /><Links />
    </head><body><noscript><style>{'.menu-toggle {display:none!important} @media(max-width:850px){.site-header{height:auto;min-height:84px;flex-wrap:wrap;padding-block:16px}.navigation{display:flex;order:3;flex-basis:100%;flex-wrap:wrap;gap:8px 24px}.navigation a{padding-block:8px}.header-actions{margin-inline-start:auto}}'}</style></noscript>{children}<ScrollRestoration /><Scripts /></body>
  </html>;
}
export default function Root() { return <Outlet />; }
export function ErrorBoundary() {
  const error = useRouteError();
  const locale = useLocation().pathname.startsWith('/ar') ? 'ar' : 'en';
  const copy = content[locale];
  return <main className="error-page"><p className="eyebrow">{copy.prototype}</p>
    <h1>{isRouteErrorResponse(error) && error.status === 404 ? copy.notFound : copy.error}</h1>
    <p>{copy.errorHelp}</p><a className="button button-primary" href={`/${locale}`}>{copy.back}</a>
  </main>;
}
