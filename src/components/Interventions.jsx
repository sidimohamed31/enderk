import { useState } from 'react';
import { Droplet, Waves, DollarSign, Zap, BookOpen, Check } from 'lucide-react';
import PageHeader from './PageHeader';

export default function Interventions({ t, lang }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  const categoryIcons = {
    water: <Droplet size={16} />,
    ocean: <Waves size={16} />,
    economy: <DollarSign size={16} />,
    energy: <Zap size={16} />,
    community: <BookOpen size={16} />,
  };

  const categories = [
    { id: 'all', name: lang === 'ar' ? 'الكل' : lang === 'fr' ? 'Tous' : 'All' },
    { id: 'water', name: t.interventions.categories.water, icon: categoryIcons.water },
    { id: 'ocean', name: t.interventions.categories.ocean, icon: categoryIcons.ocean },
    { id: 'economy', name: t.interventions.categories.economy, icon: categoryIcons.economy },
    { id: 'energy', name: t.interventions.categories.energy, icon: categoryIcons.energy },
    { id: 'community', name: t.interventions.categories.community, icon: categoryIcons.community },
  ];

  const filteredInterventions = activeCategory === 'all'
    ? t.interventions.list
    : t.interventions.list.filter((item) => item.cat === activeCategory);

  const activities = lang === 'ar'
    ? [
        'إطلاق حملات التوعية وبناء القدرات المحلية.',
        'تنفيذ مبادرات ميدانية لدعم الفئات الهشة.',
        'تعزيز الشراكات الفنية والحكومية المستمرة.',
      ]
    : lang === 'fr'
      ? [
          'Campagnes de sensibilisation et renforcement des capacités locales.',
          'Actions de terrain au service des communautés vulnérables.',
          'Partenariats techniques et institutionnels durables.',
        ]
      : [
          'Capacity building & awareness campaigns.',
          'Field implementations supporting vulnerable communities.',
          'Fostering technical and governmental partnerships.',
        ];

  return (
    <section id="interventions" className="page-section">
      <div className="container">
        <PageHeader title={t.interventions.title} subtitle={t.interventions.subtitle} />

        <div className="filter-row" role="tablist" aria-label={t.interventions.title}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`filter-chip${activeCategory === cat.id ? ' is-active' : ''}`}
              onClick={() => {
                setActiveCategory(cat.id);
                setExpandedId(null);
              }}
            >
              {cat.icon}
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        <div className="card-grid" style={{ marginBottom: 64 }}>
          {filteredInterventions.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`intervention-card${isExpanded ? ' is-open' : ''}`}
                aria-expanded={isExpanded}
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <div className="intervention-top">
                  <div className="icon-tile" style={{ width: 40, height: 40 }}>{categoryIcons[item.cat]}</div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    {item.id.toString().padStart(2, '0')}
                  </span>
                </div>
                <h3>{item.name}</h3>
                <p className={isExpanded ? '' : 'clamp-3'}>{item.desc}</p>
                {isExpanded && (
                  <div className="activity-list">
                    <h4>{lang === 'ar' ? 'الأنشطة الرئيسية:' : lang === 'fr' ? 'Activités principales :' : 'Core Activities:'}</h4>
                    {activities.map((line) => (
                      <div key={line} className="activity-item">
                        <Check size={14} style={{ color: 'var(--forest-700)', marginTop: 3, flexShrink: 0 }} />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div id="goals">
          <PageHeader as="h2" title={t.goals.title} subtitle={t.goals.subtitle} />
          <div className="goals-grid">
            {t.goals.list.map((goal, index) => (
              <article key={goal} className="card goal-card">
                <div className="goal-num">{index + 1}</div>
                <p style={{ fontWeight: 600 }}>{goal}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
