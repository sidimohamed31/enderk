import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Hero from './components/Hero';
import StatsSection from './components/StatsSection';
import NewsSection from './components/NewsSection';
import AboutUs from './components/AboutUs';
import Interventions from './components/Interventions';
import ProjectMap from './components/ProjectMap';
import VolunteerForm from './components/VolunteerForm';
import DonatePortal from './components/DonatePortal';
import Contact from './components/Contact';
import MapAdmin from './components/MapAdmin';
import AdminLogin from './components/AdminLogin';
import NewsDetail from './components/NewsDetail';
import { getApiBaseUrl } from './lib/projectsApi';
import { translations } from './data/translations';

const LANGS = ['ar', 'fr', 'en'];

function readSavedLang() {
  try {
    const saved = localStorage.getItem('enderek-lang');
    return LANGS.includes(saved) ? saved : 'ar';
  } catch {
    return 'ar';
  }
}

function ProtectedAdmin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('admin_auth') === '1');
  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;
  return <MapAdmin />;
}

function App() {
  const [lang, setLang] = useState(readSavedLang);
  const { pathname } = useLocation();

  const t = translations[lang] || translations.ar;

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.style.colorScheme = 'light';
    try { localStorage.setItem('enderek-lang', lang); } catch { /* ignore quota */ }
  }, [lang, pathname]);

  useEffect(() => {
    const url = `${getApiBaseUrl()}/health`;
    fetch(url).catch(() => {});
    const timer = setInterval(() => fetch(url).catch(() => {}), 14 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Routes>
      <Route path="/admin" element={<ProtectedAdmin />} />
      <Route element={<Layout lang={lang} setLang={setLang} t={t} />}>
        <Route path="/" element={<><Hero t={t} lang={lang} /><StatsSection t={t} lang={lang} /><NewsSection t={t} lang={lang} /></>} />
        <Route path="/news/:id" element={<NewsDetail t={t} lang={lang} />} />
        <Route path="/about" element={<AboutUs t={t} lang={lang} />} />
        <Route path="/interventions" element={<Interventions t={t} lang={lang} />} />
        <Route path="/map" element={<ProjectMap t={t} lang={lang} />} />
        <Route path="/volunteer" element={<VolunteerForm t={t} lang={lang} />} />
        <Route path="/donate" element={<DonatePortal t={t} lang={lang} />} />
        <Route path="/contact" element={<Contact t={t} lang={lang} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
