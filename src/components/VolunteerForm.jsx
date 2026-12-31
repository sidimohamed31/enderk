import { useState } from 'react';
import { User, Mail, Phone, MapPin, Briefcase, Heart, Download } from 'lucide-react';
import logoImg from '../assets/logo-256.png';
import { submitVolunteer } from '../lib/volunteerApi';
import PageHeader from './PageHeader';

export default function VolunteerForm({ t, lang }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    region: '',
    interest: '',
    experience: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const downloadCard = async () => {
    try {
      await document.fonts.load('22px "thmanyah sans"');
      await document.fonts.load('bold 22px "thmanyah sans"');
    } catch {
      // Fall back to the family stack below if the webfont is unavailable.
    }
    const W = 520, H = 330, S = 2;
    const canvas = document.createElement('canvas');
    canvas.width = W * S;
    canvas.height = H * S;
    const ctx = canvas.getContext('2d');
    ctx.scale(S, S);

    const rRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + h - r);
      ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
      ctx.lineTo(x + r, y + h);
      ctx.arcTo(x, y + h, x, y + h - r, r);
      ctx.lineTo(x, y + r);
      ctx.arcTo(x, y, x + r, y, r);
      ctx.closePath();
    };

    const render = (logo) => {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#12352a');
      bg.addColorStop(1, '#0c241c');
      ctx.fillStyle = bg;
      rRect(0, 0, W, H, 20);
      ctx.fill();

      ctx.strokeStyle = '#2d8a64';
      ctx.lineWidth = 2;
      rRect(1, 1, W - 2, H - 2, 19);
      ctx.stroke();

      if (logo) ctx.drawImage(logo, 30, 30, 28, 28);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "thmanyah sans", sans-serif';
      ctx.fillText('ENDEREK', 66, 46);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = '9px "thmanyah sans", sans-serif';
      ctx.fillText('ENVIRONMENTAL NGO', 66, 60);

      const badgeLabel = t.form_ui.activeVolunteer;
      const badgeW = 132, badgeH = 24, badgeX = W - badgeW - 28;
      ctx.fillStyle = 'rgba(45,138,100,0.2)';
      rRect(badgeX, 31, badgeW, badgeH, 8);
      ctx.fill();
      ctx.strokeStyle = '#7dcea0';
      ctx.lineWidth = 1;
      rRect(badgeX, 31, badgeW, badgeH, 8);
      ctx.stroke();
      ctx.fillStyle = '#d8f3e4';
      ctx.font = 'bold 10px "thmanyah sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(badgeLabel, badgeX + badgeW / 2, 47);
      ctx.textAlign = 'left';

      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(30, 82); ctx.lineTo(W - 30, 82); ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      rRect(30, 100, 68, 68, 14);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(64, 122, 13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(64, 160, 18, 11, 0, Math.PI, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px "thmanyah sans", sans-serif';
      ctx.fillText(form.name || t.form_ui.fullName, 116, 130);

      ctx.fillStyle = '#7dcea0';
      ctx.font = '13px "thmanyah sans", sans-serif';
      ctx.fillText(form.interest || t.form_ui.preferredArea, 116, 152);

      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.beginPath(); ctx.moveTo(30, 198); ctx.lineTo(W - 30, 198); ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '8px "thmanyah sans", sans-serif';
      ctx.fillText(t.form_ui.volunteerId.toUpperCase(), 30, 222);
      ctx.fillStyle = '#e0e0e0';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`ED-${(form.phone || '0000').slice(-4)}-2026`, 30, 242);

      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '8px "thmanyah sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(t.form_ui.location.toUpperCase(), W - 30, 222);
      ctx.fillStyle = '#e0e0e0';
      ctx.font = 'bold 14px "thmanyah sans", sans-serif';
      ctx.fillText(form.region || (lang === 'ar' ? 'موريتانيا' : lang === 'fr' ? 'Mauritanie' : 'Mauritania'), W - 30, 242);
      ctx.textAlign = 'left';

      ctx.fillStyle = 'rgba(125,206,160,0.85)';
      ctx.font = '10px "thmanyah sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('www.enderek.org', W / 2, 290);

      const link = document.createElement('a');
      link.download = `volunteer-card-${(form.name || 'volunteer').replace(/\s+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    const img = new Image();
    img.onload = () => render(img);
    img.onerror = () => render(null);
    img.src = logoImg;
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.name.trim()) tempErrors.name = t.form_ui.nameRequired;
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) tempErrors.email = t.form_ui.emailInvalid;
    if (!form.phone.trim()) tempErrors.phone = t.form_ui.phoneRequired;
    if (!form.region.trim()) tempErrors.region = t.form_ui.regionRequired;
    if (!form.interest) tempErrors.interest = t.form_ui.interestRequired;
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await submitVolunteer(form);
      setIsSuccess(true);
    } catch {
      setSubmitError(t.form_ui.genericError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="volunteer" className="page-section">
      <div className="container">
        <PageHeader title={t.volunteer.title} subtitle={t.volunteer.subtitle} />

        <div className="split-form">
          <div className="card form-card">
            {!isSuccess ? (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="vol-name">{t.volunteer.form.name}</label>
                  <div className="input-with-icon">
                    <User size={18} className="field-icon" />
                    <input
                      id="vol-name"
                      type="text"
                      className="form-control"
                      autoComplete="name"
                      placeholder="Ahmed Mohamed"
                      value={form.name}
                      aria-invalid={Boolean(errors.name)}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="vol-email">{t.volunteer.form.email}</label>
                  <div className="input-with-icon">
                    <Mail size={18} className="field-icon" />
                    <input
                      id="vol-email"
                      type="email"
                      className="form-control"
                      autoComplete="email"
                      placeholder="ahmed@example.com"
                      value={form.email}
                      aria-invalid={Boolean(errors.email)}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>

                <div className="dual">
                  <div className="form-group">
                    <label className="form-label" htmlFor="vol-phone">{t.volunteer.form.phone}</label>
                    <div className="input-with-icon">
                      <Phone size={18} className="field-icon" />
                      <input
                        id="vol-phone"
                        type="tel"
                        className="form-control"
                        autoComplete="tel"
                        placeholder="+222 44444444"
                        value={form.phone}
                        aria-invalid={Boolean(errors.phone)}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="vol-region">{t.volunteer.form.region}</label>
                    <div className="input-with-icon">
                      <MapPin size={18} className="field-icon" />
                      <input
                        id="vol-region"
                        type="text"
                        className="form-control"
                        placeholder={lang === 'ar' ? 'نواكشوط، الترارزة...' : 'Nouakchott, Trarza...'}
                        value={form.region}
                        aria-invalid={Boolean(errors.region)}
                        onChange={(e) => setForm({ ...form, region: e.target.value })}
                      />
                    </div>
                    {errors.region && <span className="field-error">{errors.region}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="vol-interest">{t.volunteer.form.interest}</label>
                  <div className="input-with-icon">
                    <Briefcase size={18} className="field-icon" />
                    <select
                      id="vol-interest"
                      className="form-control"
                      value={form.interest}
                      aria-invalid={Boolean(errors.interest)}
                      onChange={(e) => setForm({ ...form, interest: e.target.value })}
                    >
                      <option value="" disabled>{t.form_ui.chooseInterest}</option>
                      {t.interventions.list.map((item) => (
                        <option key={item.id} value={item.name}>{item.name}</option>
                      ))}
                    </select>
                  </div>
                  {errors.interest && <span className="field-error">{errors.interest}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="vol-experience">{t.volunteer.form.experience}</label>
                  <textarea
                    id="vol-experience"
                    className="form-control"
                    rows="4"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  />
                </div>

                {submitError && <div className="form-alert" role="alert">{submitError}</div>}

                <button type="submit" className="btn-primary btn-block" disabled={isSubmitting}>
                  {isSubmitting ? t.volunteer.form.submitting : t.volunteer.form.submit}
                </button>
              </form>
            ) : (
              <div className="success-panel">
                <div className="success-icon"><Heart size={28} /></div>
                <h2>{t.volunteer.form.success_title}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t.volunteer.form.success_desc}</p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setIsSuccess(false);
                    setSubmitError('');
                    setForm({ name: '', email: '', phone: '', region: '', interest: '', experience: '' });
                  }}
                >
                  {t.form_ui.submitAnother}
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="volunteer-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img src={logoImg} alt="" width="28" height="28" />
                  <strong>{t.volunteer.form.card_org}</strong>
                </div>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: 'white', borderColor: 'rgba(255,255,255,0.2)' }}>
                  {isSuccess ? t.form_ui.activeVolunteer : t.volunteer.form.card_status}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div className="icon-tile" style={{ background: 'rgba(255,255,255,0.08)', color: 'white' }}>
                  <User size={26} />
                </div>
                <div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700 }} className={form.name ? '' : 'placeholder'}>
                    {form.name || t.form_ui.fullName}
                  </div>
                  <div className={form.interest ? '' : 'muted'} style={{ fontSize: '0.85rem' }}>
                    {form.interest || t.form_ui.preferredArea}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 12 }}>
                <div>
                  <div className="muted" style={{ fontSize: '0.7rem' }}>{t.form_ui.volunteerId}</div>
                  <strong>{isSuccess ? `ED-${form.phone.slice(-4)}-2026` : 'ED-XXXX-2026'}</strong>
                </div>
                <div style={{ textAlign: 'end' }}>
                  <div className="muted" style={{ fontSize: '0.7rem' }}>{t.form_ui.location}</div>
                  <strong>{form.region || (lang === 'ar' ? 'موريتانيا' : lang === 'fr' ? 'Mauritanie' : 'Mauritania')}</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn-secondary btn-block"
              disabled={!isSuccess}
              onClick={downloadCard}
            >
              <Download size={16} />
              {t.form_ui.downloadCard}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
