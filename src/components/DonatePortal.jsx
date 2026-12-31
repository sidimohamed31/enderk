import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Sparkles, ShieldAlert } from 'lucide-react';
import PageHeader from './PageHeader';
import {
  ORG_EMAIL,
  ORG_PHONE_DISPLAY,
  ORG_PHONE_TEL,
  ORG_WHATSAPP_NUMBER,
} from '../data/contactInfo';
import {
  IMPACT_AMOUNT,
  clampDonationAmount,
  estimateImpact,
} from '../data/impactCosts';

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.84C21.94 6.4 17.5 2 12.04 2m5.76 13.99c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.93-4.36-.14-.19-1.15-1.53-1.15-2.92s.73-2.07.99-2.35c.24-.27.53-.34.71-.34h.51c.16 0 .38-.06.59.45.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.15.46.12.63-.07.17-.19.73-.85.93-1.14.19-.29.39-.24.65-.14.27.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38"
      />
    </svg>
  );
}

function formatNumber(value, lang) {
  const locale = lang === 'ar' ? 'ar-MR' : lang === 'fr' ? 'fr-MR' : 'en-US';
  return new Intl.NumberFormat(locale, { numberingSystem: 'latn', maximumFractionDigits: 0 }).format(value);
}

export default function DonatePortal({ t, lang }) {
  const [amountInput, setAmountInput] = useState(String(IMPACT_AMOUNT.defaultMru));
  const amount = clampDonationAmount(amountInput);
  const impact = useMemo(() => estimateImpact(amount), [amount]);
  const sliderValue = Math.min(amount, IMPACT_AMOUNT.sliderMaxMru);

  const whatsappMessage = amount > 0
    ? t.donate.whatsapp_message_amount.replace('{amount}', formatNumber(amount, lang))
    : t.donate.whatsapp_message;
  const whatsappHref = `https://wa.me/${ORG_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  const setAmount = (next) => {
    if (next === '') {
      setAmountInput('');
      return;
    }
    setAmountInput(String(clampDonationAmount(next)));
  };

  return (
    <section id="donate" className="page-section">
      <div className="container">
        <PageHeader title={t.donate.title} subtitle={t.donate.subtitle} />

        <div className="split-form">
          <div className="card form-card donate-contact">
            <h2>{t.donate.contact_title}</h2>
            <p className="donate-contact-copy">{t.donate.contact_text}</p>

            <a
              className="btn-whatsapp btn-block"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              {t.donate.whatsapp_cta}
            </a>

            <div className="donate-secondary">
              <p>{t.donate.other_ways}</p>
              <a href={`tel:${ORG_PHONE_TEL}`} className="donate-secondary-link">
                <Phone size={18} />
                <span dir="ltr">{ORG_PHONE_DISPLAY}</span>
              </a>
              <a href={`mailto:${ORG_EMAIL}`} className="donate-secondary-link">
                <Mail size={18} />
                <span>{ORG_EMAIL}</span>
              </a>
              <Link to="/contact" className="donate-secondary-link">
                {t.donate.contact_page}
              </Link>
            </div>
          </div>

          <aside className="card impact-panel">
            <div className="impact-heading">
              <Sparkles size={22} color="var(--forest-700)" />
              <h2>{t.donate.impact_calc}</h2>
            </div>

            <div className="impact-controls">
              <label className="form-label" htmlFor="donate-amount">{t.donate.amount_label}</label>
              <div className="impact-amount-row">
                <input
                  id="donate-amount"
                  className="form-control"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max={IMPACT_AMOUNT.inputMaxMru}
                  step="1"
                  value={amountInput}
                  onChange={(event) => setAmount(event.target.value)}
                />
                <span className="impact-currency">MRU</span>
              </div>

              <label className="sr-only" htmlFor="donate-amount-slider">{t.donate.amount_slider}</label>
              <input
                id="donate-amount-slider"
                className="impact-slider"
                type="range"
                min="0"
                max={IMPACT_AMOUNT.sliderMaxMru}
                step={IMPACT_AMOUNT.sliderStepMru}
                value={sliderValue}
                aria-valuemin={0}
                aria-valuemax={IMPACT_AMOUNT.sliderMaxMru}
                aria-valuenow={sliderValue}
                aria-valuetext={`${formatNumber(sliderValue, lang)} MRU`}
                onChange={(event) => setAmount(event.target.value)}
              />

              <div className="impact-presets" role="group" aria-label={t.donate.presets_label}>
                {IMPACT_AMOUNT.presetsMru.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`impact-preset${amount === preset ? ' is-active' : ''}`}
                    aria-pressed={amount === preset}
                    onClick={() => setAmount(preset)}
                  >
                    {formatNumber(preset, lang)}
                  </button>
                ))}
              </div>
              <p className="impact-estimator-note">{t.donate.estimator_note}</p>
            </div>

            <div className="impact-list" aria-live="polite" aria-atomic="true">
              <div className="impact-row">
                <div className="impact-num">{formatNumber(impact.trees, lang)}</div>
                <p>{t.donate.impact_trees}</p>
              </div>
              <div className="impact-row">
                <div className="impact-num">{formatNumber(impact.water, lang)}</div>
                <p>{t.donate.impact_water}</p>
              </div>
              <div className="impact-row">
                <div className="impact-num">{formatNumber(impact.beach, lang)}</div>
                <p>{t.donate.impact_waste}</p>
              </div>
              <div className="impact-row">
                <div className="impact-num">{formatNumber(impact.climate, lang)}</div>
                <p>{t.donate.impact_climate}</p>
              </div>
              <div className="impact-box">
                <ShieldAlert size={22} style={{ color: 'var(--forest-700)', flexShrink: 0 }} />
                <span>{amount > 0 ? t.donate.impact_note : t.donate.impact_empty}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
