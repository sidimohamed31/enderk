import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout({ lang, setLang, t }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">{t.ui.skip}</a>
      <Navbar lang={lang} setLang={setLang} t={t} />
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <Footer t={t} lang={lang} />
    </div>
  );
}
