import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useParams,
} from "react-router";
import "@fontsource-variable/geist";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "./studio.css";
import { login, logout, me, type AdminUser } from "./api";
import { sections, t, titles, type Section } from "./i18n";
import type { Locale } from "./types";
import { Overview } from "./pages/Overview";
import { ContentWorkspace } from "./pages/ContentWorkspace";
import { Projects } from "./pages/Projects";
import { Inquiries } from "./pages/Inquiries";
import { MediaLibrary } from "./pages/MediaLibrary";
import { Notice } from "./ui";

function Login({ onLogin }: { onLogin: (user: AdminUser) => void }) {
  const { locale: param } = useParams();
  const locale: Locale = param === "ar" ? "ar" : "en";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="login" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <div className="login-mark">
        MD<span> / STUDIO</span>
      </div>
      <form
        className="login-panel"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError("");
          try {
            onLogin(await login(email, password));
          } catch (issue) {
            setError(issue instanceof Error ? issue.message : "Sign in failed");
          } finally {
            setBusy(false);
          }
        }}
      >
        <p className="eyebrow">
          PRIVATE CONTENT OPERATIONS / إدارة المحتوى الخاصة
        </p>
        <h1>{locale === "ar" ? "إدارة القصة." : "Shape the story."}</h1>
        <p className="muted">
          {locale === "ar"
            ? "دخول خاص للمسؤول المصرّح له فقط."
            : "Authorized administrator access only."}
        </p>
        <label>
          {t(locale, "email")}
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          {t(locale, "password")}
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error && <Notice message={error} />}
        <button className="primary" disabled={busy}>
          {busy ? t(locale, "loading") : t(locale, "signIn")}
        </button>
        <div className="language-links">
          <Link to="/en/overview">English</Link>
          <span> / </span>
          <Link to="/ar/overview">العربية</Link>
        </div>
      </form>
    </div>
  );
}

function Dashboard({
  user,
  onLogout,
  logoutError,
}: {
  user: AdminUser;
  onLogout: () => void;
  logoutError: string;
}) {
  const params = useParams();
  const locale: Locale = params.locale === "ar" ? "ar" : "en";
  const section: Section =
    sections.find((item) => item === params.section) ?? "overview";
  const other: Locale = locale === "en" ? "ar" : "en";
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.title = `${t(locale, section)} — Moaz Studio`;
  }, [locale, section]);
  return (
    <div className="studio" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <aside className="sidebar">
        <Link to={`/${locale}/overview`} className="brand">
          <strong>MD</strong>
          <span>
            STUDIO
            <br />
            CONTENT OPERATIONS
          </span>
        </Link>
        <div className="nav-caption">
          {locale === "ar" ? "مساحة الإدارة" : "WORKSPACE"} <span>01 — 10</span>
        </div>
        <nav
          aria-label={locale === "ar" ? "القائمة الرئيسية" : "Main navigation"}
        >
          {sections.map((item, index) => (
            <Link
              key={item}
              to={`/${locale}/${item}`}
              aria-current={section === item ? "page" : undefined}
            >
              <small>{String(index + 1).padStart(2, "0")}</small>
              <span>{t(locale, item)}</span>
              <b aria-hidden="true">↗</b>
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className="status-dot" /> PRIVATE SESSION
          <br />
          <small>{user.email}</small>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <span>
            {t(locale, "studio")} <i>/</i> {t(locale, section)}
          </span>
          <div>
            <Link to={`/${other}/${section}`} lang={other}>
              {other === "ar" ? "العربية" : "EN"}
            </Link>
            <button onClick={onLogout}>{t(locale, "signOut")} ↗</button>
          </div>
        </header>
        <main id="main">
          {logoutError && <Notice message={logoutError} />}
          <div className="page-head">
            <div>
              <p className="eyebrow">
                {String(sections.indexOf(section) + 1).padStart(2, "0")} /{" "}
                {t(locale, section)}
              </p>
              <h1>{t(locale, titles[section])}</h1>
            </div>
            <span className="head-rule" />
          </div>
          {section === "overview" ? (
            <Overview locale={locale} />
          ) : section === "projects" ? (
            <Projects locale={locale} />
          ) : section === "inquiries" ? (
            <Inquiries locale={locale} />
          ) : section === "media" ? (
            <MediaLibrary locale={locale} />
          ) : (
            <ContentWorkspace locale={locale} section={section} />
          )}
        </main>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [logoutError, setLogoutError] = useState("");
  useEffect(() => {
    me()
      .then(setUser)
      .catch(() => undefined)
      .finally(() => setChecking(false));
  }, []);
  useEffect(() => {
    const clear = () => setUser(null);
    window.addEventListener("moaz:unauthorized", clear);
    return () => window.removeEventListener("moaz:unauthorized", clear);
  }, []);
  if (checking)
    return (
      <div className="boot">
        MD / STUDIO <span>LOADING</span>
      </div>
    );
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en/overview" replace />} />
      <Route
        path="/:locale/:section"
        element={
          user ? (
            <Dashboard
              user={user}
              logoutError={logoutError}
              onLogout={() => {
                logout()
                  .then(() => {
                    setLogoutError("");
                    setUser(null);
                  })
                  .catch((issue) =>
                    setLogoutError(
                      issue instanceof Error
                        ? issue.message
                        : "Sign out failed",
                    ),
                  );
              }}
            />
          ) : (
            <Login onLogin={setUser} />
          )
        }
      />
      <Route path="*" element={<Navigate to="/en/overview" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
