import { useNavigate } from 'react-router-dom';
import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react';
import logoImg from '../assets/logo-256.png';
import { ORG_EMAIL, ORG_PHONE_DISPLAY, ORG_PHONE_TEL } from '../data/contactInfo';

export default function Footer({ t }) {
  const navigate = useNavigate();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer" style={{ position: 'relative' }}>
      <button
        type="button"
        className="back-to-top"
        onClick={scrollToTop}
        aria-label={t.nav.home}
      >
        <ArrowUp size={18} />
      </button>

      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <img src={logoImg} alt="" width="44" height="44" />
              <strong>{t.footer.about_title}</strong>
            </div>
            <p>{t.footer.about_desc}</p>
            <p style={{ marginTop: 14, fontStyle: 'italic' }}>“{t.slogan}”</p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.05rem', marginBottom: 14 }}>{t.footer.links_title}</h2>
            <div className="footer-links">
              <button type="button" onClick={() => navigate('/')}>{t.nav.home}</button>
              <button type="button" onClick={() => navigate('/about')}>{t.nav.about}</button>
              <button type="button" onClick={() => navigate('/interventions')}>{t.nav.interventions}</button>
              <button type="button" onClick={() => navigate('/map')}>{t.nav.map}</button>
              <button type="button" onClick={() => navigate('/volunteer')}>{t.nav.volunteer}</button>
              <button type="button" onClick={() => navigate('/donate')}>{t.nav.donate}</button>
              <button type="button" onClick={() => navigate('/contact')}>{t.nav.contact}</button>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.05rem', marginBottom: 14 }}>{t.contact.info_title}</h2>
            <div className="footer-links">
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <MapPin size={16} /> {t.contact.address}
              </span>
              <a href={`mailto:${ORG_EMAIL}`} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Mail size={16} /> {ORG_EMAIL}
              </a>
              <a href={`tel:${ORG_PHONE_TEL}`} style={{ display: 'flex', gap: 8, alignItems: 'center', direction: 'ltr' }}>
                <Phone size={16} /> {ORG_PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </div>

        <div className="footer-legal">
          <span>{t.footer.rights}</span>
        </div>
      </div>
    </footer>
  );
}
