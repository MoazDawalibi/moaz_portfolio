import type { ReactNode } from 'react';
import { Link, useNavigation, useRouteLoaderData } from 'react-router';
import { content, type Locale } from '../content/prototype';
import { ui } from '../content/public';
import { Header } from './Header';
import { Monogram } from './Monogram';
import type { loader as rootLoader } from '../root';

export function PublicShell({ locale, children, alternatePath }: { locale: Locale; children: ReactNode; alternatePath?: string }) {
  const copy = content[locale];
  const labels = ui[locale];
  const navigation = useNavigation();
  const published = useRouteLoaderData<typeof rootLoader>('root');
  return <>
    <Header locale={locale} copy={copy} alternatePath={alternatePath} />
    {navigation.state !== 'idle' && <div className="route-loading" role="status">{locale === 'ar' ? 'جارٍ تحميل الصفحة…' : 'Loading page…'}</div>}
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="site-footer">
      <div className="footer-identity"><Monogram /><span>{copy.name}</span></div>
      <nav aria-label={labels.privacy}>
        <Link to={`/${locale}`}>{copy.home}</Link>
        <Link to={`/${locale}/projects`}>{copy.projects}</Link>
        <Link to={`/${locale}/resume`}>{labels.resume}</Link>
        <Link to={`/${locale}/privacy`}>{labels.privacy}</Link>
      </nav>
      {!!published?.links.length && <nav aria-label={locale === 'ar' ? 'روابط موثقة' : 'Verified links'}>{published.links.map(item => <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer">{item.label}</a>)}</nav>}
      <p>{labels.localPreview}</p>
    </footer>
  </>;
}
