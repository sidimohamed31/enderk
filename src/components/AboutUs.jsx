import { Eye, ShieldCheck, Heart, Award, Users } from 'lucide-react';
import PageHeader from './PageHeader';

const ICONS = [ShieldCheck, Eye, Heart, Award, Users];

export default function AboutUs({ t }) {
  return (
    <section id="about" className="page-section">
      <div className="container">
        <PageHeader title={t.about.title} />

        <div className="card prose-card reading-text" style={{ marginBottom: 28 }}>
          <p>{t.about.text1}</p>
          <p>{t.about.text2}</p>
        </div>

        <div className="split-2" style={{ marginBottom: 48 }}>
          <article className="card feature-card">
            <div className="icon-tile"><Eye size={24} /></div>
            <h2 style={{ fontSize: '1.45rem' }}>{t.about.vision_title}</h2>
            <p style={{ color: 'var(--text-secondary)' }}>{t.about.vision_text}</p>
          </article>
          <article className="card feature-card">
            <div className="icon-tile"><Award size={24} /></div>
            <h2 style={{ fontSize: '1.45rem' }}>{t.about.mission_title}</h2>
            <p style={{ color: 'var(--text-secondary)' }}>{t.about.mission_text}</p>
          </article>
        </div>

        <PageHeader as="h2" title={t.about.values_title} />
        <div className="values-grid">
          {t.about.values_list.map((val, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <article key={val.title} className="card feature-card card-interactive">
                <div className="icon-tile"><Icon size={22} /></div>
                <h3 style={{ fontSize: '1.1rem' }}>{val.title}</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{val.desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
