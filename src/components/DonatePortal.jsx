import { useState } from 'react';
import { ShieldAlert, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import PageHeader from './PageHeader';

export default function DonatePortal({ t, lang }) {
  const [donateType, setDonateType] = useState('one_time');
  const [selectedAmount, setSelectedAmount] = useState(500);
  const [customAmount, setCustomAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bankily');
  const [phoneNum, setPhoneNum] = useState('');
  const [cardDetails, setCardDetails] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const donationAmounts = [100, 200, 500, 1000, 2000];
  const getAmount = () => (customAmount ? parseFloat(customAmount) || 0 : selectedAmount);
  const amount = getAmount();
  const treesPlanted = Math.floor(amount / 100);
  const waterSecured = Math.floor(amount * 0.5);
  const beachCleaned = Math.floor(amount * 0.05);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (amount <= 0) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 2000);
  };

  return (
    <section id="donate" className="page-section">
      <div className="container">
        <PageHeader title={t.donate.title} subtitle={t.donate.subtitle} />

        <div className="split-form">
          <div className="card form-card">
            {!isSuccess ? (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="segmented" role="group" aria-label={t.donate.title}>
                  <button type="button" className={donateType === 'one_time' ? 'is-active' : ''} onClick={() => setDonateType('one_time')}>
                    {t.donate.one_time}
                  </button>
                  <button type="button" className={donateType === 'monthly' ? 'is-active' : ''} onClick={() => setDonateType('monthly')}>
                    {t.donate.monthly}
                  </button>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">{t.donate.amount_label}</label>
                  <div className="amount-grid">
                    {donationAmounts.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className={`amount-btn${selectedAmount === amt && !customAmount ? ' is-active' : ''}`}
                        onClick={() => { setSelectedAmount(amt); setCustomAmount(''); }}
                      >
                        {amt}
                      </button>
                    ))}
                  </div>
                  <label className="form-label" htmlFor="donate-custom">{t.donate.custom_amount}</label>
                  <input
                    id="donate-custom"
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder={t.donate.custom_amount}
                    value={customAmount}
                    onChange={(e) => { setCustomAmount(e.target.value); setSelectedAmount(0); }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <span className="form-label">{t.donate.method_label}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      ['bankily', t.donate.methods.bankily],
                      ['masrivi', t.donate.methods.masrivi],
                      ['card', t.donate.methods.card],
                    ].map(([id, label]) => (
                      <label key={id} className={`pay-option${paymentMethod === id ? ' is-active' : ''}`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === id}
                          onChange={() => setPaymentMethod(id)}
                        />
                        <span style={{ fontWeight: 700 }}>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {paymentMethod === 'card' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <input className="form-control" placeholder={t.donate.card_name} autoComplete="cc-name" value={cardDetails.name} onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })} />
                    <input className="form-control" placeholder={t.donate.card_num} autoComplete="cc-number" value={cardDetails.number} onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })} />
                    <div className="dual">
                      <input className="form-control" placeholder={t.donate.card_expiry} autoComplete="cc-exp" value={cardDetails.expiry} onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })} />
                      <input className="form-control" placeholder={t.donate.card_cvc} autoComplete="cc-csc" value={cardDetails.cvc} onChange={(e) => setCardDetails({ ...cardDetails, cvc: e.target.value })} />
                    </div>
                  </div>
                ) : (
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="donate-phone">{t.form_ui.phoneLinked}</label>
                    <input
                      id="donate-phone"
                      type="tel"
                      className="form-control"
                      placeholder="+222 XXXXXXXX"
                      value={phoneNum}
                      onChange={(e) => setPhoneNum(e.target.value)}
                    />
                  </div>
                )}

                <button type="submit" className="btn-primary btn-block" disabled={isSubmitting || amount <= 0}>
                  {isSubmitting ? t.form_ui.processing : t.donate.submit}
                  <ArrowRight size={16} style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
                </button>
              </form>
            ) : (
              <div className="success-panel">
                <div className="success-icon"><CheckCircle2 size={28} /></div>
                <h2>{t.form_ui.donateThanks}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t.donate.success}</p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => { setIsSuccess(false); setCustomAmount(''); setSelectedAmount(500); }}
                >
                  {t.form_ui.donateAgain}
                </button>
              </div>
            )}
          </div>

          <aside className="card impact-panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <Sparkles size={22} color="var(--forest-700)" />
              <h2 style={{ fontSize: '1.2rem' }}>{t.donate.impact_calc}</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="impact-row">
                <div className="impact-num">{treesPlanted}</div>
                <p>{t.donate.impact_trees}</p>
              </div>
              <div className="impact-row">
                <div className="impact-num">{waterSecured}</div>
                <p>{t.donate.impact_water}</p>
              </div>
              <div className="impact-row">
                <div className="impact-num">{beachCleaned}</div>
                <p>{t.donate.impact_waste}</p>
              </div>
              <div className="impact-box" style={{ marginTop: 8 }}>
                <ShieldAlert size={22} style={{ color: 'var(--forest-700)', flexShrink: 0 }} />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t.form_ui.impactNote}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
