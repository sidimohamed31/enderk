import { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';
import PageHeader from './PageHeader';
import { ORG_EMAIL, ORG_PHONE_DISPLAY, ORG_PHONE_TEL } from '../data/contactInfo';

export default function Contact({ t }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    }, 1200);
  };

  return (
    <section id="contact" className="page-section">
      <div className="container">
        <PageHeader title={t.contact.title} subtitle={t.contact.subtitle} />

        <div className="split-form">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card form-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 20 }}>{t.contact.info_title}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="contact-item">
                  <div className="icon-tile"><MapPin size={20} /></div>
                  <div>
                    <span className="form-label" style={{ marginBottom: 2 }}>{t.contact.address_label}</span>
                    <p>{t.contact.address}</p>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="icon-tile"><Mail size={20} /></div>
                  <div>
                    <span className="form-label" style={{ marginBottom: 2 }}>{t.contact.email_label}</span>
                    <a href={`mailto:${ORG_EMAIL}`}>{ORG_EMAIL}</a>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="icon-tile"><Phone size={20} /></div>
                  <div>
                    <span className="form-label" style={{ marginBottom: 2 }}>{t.contact.phone_label}</span>
                    <a href={`tel:${ORG_PHONE_TEL}`} style={{ direction: 'ltr', display: 'inline-block' }}>{ORG_PHONE_DISPLAY}</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="card map-embed">
              <iframe
                title="ENDEREK Location"
                src="https://www.google.com/maps?q=18.1075931,-15.9731837&z=16&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, display: 'block' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="card form-card">
            {!isSuccess ? (
              <form onSubmit={handleSubmit}>
                <div className="dual">
                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-name">{t.form_ui.nameLabel}</label>
                    <input
                      id="contact-name"
                      type="text"
                      className="form-control"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-email">{t.volunteer.form.email}</label>
                    <input
                      id="contact-email"
                      type="email"
                      className="form-control"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-subject">{t.contact.form.subject}</label>
                  <input
                    id="contact-subject"
                    type="text"
                    className="form-control"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-message">{t.contact.form.message}</label>
                  <textarea
                    id="contact-message"
                    className="form-control"
                    rows="5"
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn-primary btn-block" disabled={isSubmitting}>
                  <Send size={16} />
                  {isSubmitting ? t.form_ui.sending : t.contact.form.submit}
                </button>
              </form>
            ) : (
              <div className="success-panel">
                <div className="success-icon"><MessageSquare size={28} /></div>
                <h2>{t.form_ui.messageReceived}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t.contact.form.success}</p>
                <button type="button" className="btn-secondary" onClick={() => setIsSuccess(false)}>
                  {t.form_ui.sendAnother}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
