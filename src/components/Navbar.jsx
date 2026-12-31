import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Globe, Heart } from 'lucide-react';
import logoImg from '../assets/logo-256.png';

const routeMap = {
  home: '/',
  about: '/about',
  interventions: '/interventions',
  map: '/map',
  volunteer: '/volunteer',
  donate: '/donate',
  contact: '/contact',
};

export default function Navbar({ lang, setLang, t }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langRef = useRef(null);

  const navItems = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'interventions', label: t.nav.interventions },
    { id: 'map', label: t.nav.map },
    { id: 'volunteer', label: t.nav.volunteer },
    { id: 'contact', label: t.nav.contact },
  ];

  const languages = [
    { code: 'ar', name: 'العربية' },
    { code: 'fr', name: 'Français' },
    { code: 'en', name: 'English' },
  ];

  const activeSection = location.pathname === '/' ? 'home' : location.pathname.slice(1);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setLangDropdownOpen(false);
      }
    };
    const onClick = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleLangChange = (code) => {
    setLang(code);
    setLangDropdownOpen(false);
    setIsOpen(false);
  };

  const handleNavClick = (id) => {
    setIsOpen(false);
    navigate(routeMap[id] || '/');
  };

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <button type="button" className="brand" onClick={() => handleNavClick('home')}>
          <img
            src={logoImg}
            alt=""
            className="nav-logo"
            width="48"
            height="48"
          />
          <span>
            <span className="brand-name">{lang === 'ar' ? 'انديرك' : 'ENDEREK'}</span>
            <span className="brand-sub">{lang === 'ar' ? 'منظمة بيئية' : 'ENVIRONMENTAL NGO'}</span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label={t.nav.home}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link${activeSection === item.id ? ' is-active' : ''}`}
              aria-current={activeSection === item.id ? 'page' : undefined}
              onClick={() => handleNavClick(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            onClick={() => { setIsOpen(false); navigate('/donate'); }}
            className="btn-primary donate-cta"
            aria-label={t.nav.donate}
          >
            <Heart size={16} fill="currentColor" />
            <span className="donate-label">{t.nav.donate}</span>
          </button>

          <div className="lang-wrap" ref={langRef}>
            <button
              type="button"
              className="lang-btn"
              aria-expanded={langDropdownOpen}
              aria-haspopup="listbox"
              aria-label={t.ui.language}
              onClick={() => setLangDropdownOpen((open) => !open)}
            >
              <Globe size={16} />
              <span className="lang-name">{languages.find((l) => l.code === lang)?.name}</span>
            </button>

            {langDropdownOpen && (
              <div className="glass-panel lang-menu" role="listbox">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    role="option"
                    aria-selected={lang === l.code}
                    className={`lang-option${lang === l.code ? ' is-active' : ''}`}
                    onClick={() => handleLangChange(l.code)}
                  >
                    <span>{l.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="icon-btn mobile-toggle"
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            aria-label={isOpen ? t.ui.closeMenu : t.ui.menu}
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <>
          <div className="nav-backdrop" onClick={() => setIsOpen(false)} />
          <nav id="mobile-nav" className="glass-panel mobile-panel" aria-label={t.ui.menu}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mobile-link${activeSection === item.id ? ' is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 8 }}
              onClick={() => handleNavClick('donate')}
            >
              <Heart size={16} fill="currentColor" />
              {t.nav.donate}
            </button>
          </nav>
        </>
      )}
    </header>
  );
}
