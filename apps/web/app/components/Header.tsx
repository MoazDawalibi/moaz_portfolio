import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Copy, Locale } from '../content/prototype';
import { Monogram } from './Monogram';

export function Header({ locale, copy, alternatePath }: { locale: Locale; copy: Copy; alternatePath?: string }) {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const other = locale === 'en' ? 'ar' : 'en';
  const switchPath = (alternatePath ?? location.pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`)) + location.search + location.hash;
  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => {
    if (location.pathname !== `/${locale}`) return;
    const sections = ['home', 'about', 'journey', 'contact'].map(id => document.getElementById(id)).filter((element): element is HTMLElement => !!element);
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, .25, .5] });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [location.pathname, locale]);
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
    { label: copy.projects, path: `/${locale}/projects` }, { label: copy.journey, path: `/${locale}#journey` },
    { label: copy.contact, path: `/${locale}#contact` },
  ];
  return <>
    <a className="skip-link" href="#main">{copy.skip}</a>
    <header className="site-header" ref={header}>
      <Link to={`/${locale}`} className="brand" aria-label={`${copy.name} — ${copy.home}`}><Monogram /></Link>
      <nav id="main-navigation" aria-label={copy.navigation} className={`navigation ${open ? 'is-open' : ''}`}>
        {links.map(({ label, path }) => <Link key={path} to={path} aria-current={path.endsWith('/projects') && location.pathname.startsWith(path) ? 'page' : location.pathname === `/${locale}` && path.endsWith(`#${activeSection}`) ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <Link to={switchPath} className="locale-switch" hrefLang={other} lang={other} aria-label={other === 'ar' ? 'العربية' : 'English'}>{other === 'ar' ? 'AR' : 'EN'}</Link>
        <Link className="button header-cta" to={`/${locale}/start-a-project`}>{copy.start}</Link>
        <button ref={menuButton} className="menu-toggle" type="button" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? copy.close : copy.menu}<span aria-hidden="true">{open ? '−' : '+'}</span></button>
      </div>
    </header>
  </>;
}
