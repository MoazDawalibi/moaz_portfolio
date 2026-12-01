import type { ReactNode } from 'react';
import { Link, useNavigation } from 'react-router';
import { content, type Locale } from '../content/prototype';
import { ui } from '../content/public';
import { Header } from './Header';
import { Monogram } from './Monogram';

export function PublicShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const copy = content[locale];
  const labels = ui[locale];
  const navigation = useNavigation();
  return <>
    <Header locale={locale} copy={copy} />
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
      <p>{labels.localPreview}</p>
    </footer>
  </>;
}
