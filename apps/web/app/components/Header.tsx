import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Copy, Locale } from '../content/prototype';
import { Monogram } from './Monogram';

export function Header({ locale, copy }: { locale: Locale; copy: Copy }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const other = locale === 'en' ? 'ar' : 'en';
  const switchPath = location.pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`) + location.search + location.hash;
  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    };
    window.addEventListener('keydown', dismiss);
    window.addEventListener('pointerdown', outside);
    return () => { window.removeEventListener('keydown', dismiss); window.removeEventListener('pointerdown', outside); };
  }, [open]);
  const links = [
    { label: copy.home, path: `/${locale}#home` }, { label: copy.about, path: `/${locale}#about` },
    { label: copy.projects, path: `/${locale}/preview/projects` }, { label: copy.journey, path: `/${locale}/preview/journey` },
    { label: copy.contact, path: `/${locale}/preview/contact` },
  ];
  return <>
    <a className="skip-link" href="#main">{copy.skip}</a>
    <header className="site-header" ref={header}>
      <Link to={`/${locale}`} className="brand" aria-label={`${copy.name} — ${copy.home}`}><Monogram /></Link>
      <nav id="main-navigation" aria-label={copy.navigation} className={`navigation ${open ? 'is-open' : ''}`}>
        {links.map(({ label, path }) => <Link key={path} to={path} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <Link to={switchPath} className="locale-switch" hrefLang={other} lang={other} aria-label={other === 'ar' ? 'العربية' : 'English'}>{other === 'ar' ? 'AR' : 'EN'}</Link>
        <Link className="button header-cta" to={`/${locale}/preview/start-a-project`}>{copy.start}</Link>
        <button ref={menuButton} className="menu-toggle" type="button" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? copy.close : copy.menu}<span aria-hidden="true">{open ? '−' : '+'}</span></button>
      </div>
    </header>
  </>;
}
