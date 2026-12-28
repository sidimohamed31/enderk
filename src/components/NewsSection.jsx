import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, FileImage, Heart, Mail, Newspaper, Tag, Users } from 'lucide-react';
import { fetchNews, peekNewsCache } from '../lib/newsApi';
import { localize } from '../lib/localize';
import PageHeader from './PageHeader';
import EmptyState from './EmptyState';

function formatDate(dateStr, lang) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString(
      lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-FR' : 'en-US',
      { year: 'numeric', month: 'long', day: 'numeric' },
    );
  } catch {
    return dateStr;
  }
}

function CategoryBadge({ category }) {
  if (!category) return null;
  return (
    <span className="badge">
      <Tag size={10} />
      {category}
    </span>
  );
}

function FeaturedCard({ article, lang, t }) {
  const coverImage = article.images[0] || null;
  const localCategory = localize(article, 'category', lang);

  return (
    <Link to={`/news/${article.id}`} state={{ article }} className="news-featured card-interactive">
      <div className="news-featured-media">
        {coverImage ? (
          <img src={coverImage} alt={localize(article, 'title', lang)} loading="lazy" />
        ) : (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            <Newspaper size={48} color="rgba(31,92,69,0.35)" strokeWidth={1.2} />
          </div>
        )}
      </div>
      <div className="news-featured-body">
        <div className="meta-row">
          {article.category && <CategoryBadge category={localCategory} />}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={12} />
            {formatDate(article.publishedAt, lang)}
          </span>
        </div>
        <h3 style={{ fontSize: 'clamp(1.1rem, 2vw, 1.4rem)' }}>{localize(article, 'title', lang)}</h3>
        {article.excerpt && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            {localize(article, 'excerpt', lang)}
          </p>
        )}
        <span className="read-more" style={{ marginTop: 'auto' }}>
          {t.news.readMore}
          <ArrowRight size={14} style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
        </span>
      </div>
    </Link>
  );
}

function SmallCard({ article, lang, t }) {
  const coverImage = article.images[0] || null;
  const localCategory = localize(article, 'category', lang);

  return (
    <Link to={`/news/${article.id}`} state={{ article }} className="news-small card-interactive">
      <div className="news-thumb">
        {coverImage ? (
          <img src={coverImage} alt="" loading="lazy" />
        ) : (
          <FileImage size={24} strokeWidth={1.3} />
        )}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        {article.category && <div style={{ marginBottom: 6 }}><CategoryBadge category={localCategory} /></div>}
        <h3 style={{ fontSize: '0.95rem', marginBottom: 6 }}>{localize(article, 'title', lang)}</h3>
        <div className="meta-row">
          <Calendar size={11} />
          {formatDate(article.publishedAt, lang)}
        </div>
        <span className="read-more" style={{ marginTop: 8 }}>{t.news.readMore}</span>
      </div>
    </Link>
  );
}

function HelpBand({ t }) {
  const navigate = useNavigate();
  return (
    <div className="help-band">
      <div className="container">
        <PageHeader as="h2" title={t.ui.helpTitle} />
        <div className="help-grid">
          <article className="help-card">
            <Heart size={22} color="var(--forest-700)" />
            <h3>{t.ui.helpDonate}</h3>
            <p>{t.ui.helpDonateText}</p>
            <button type="button" className="btn-primary" onClick={() => navigate('/donate')}>{t.nav.donate}</button>
          </article>
          <article className="help-card">
            <Users size={22} color="var(--forest-700)" />
            <h3>{t.ui.helpVolunteer}</h3>
            <p>{t.ui.helpVolunteerText}</p>
            <button type="button" className="btn-secondary" onClick={() => navigate('/volunteer')}>{t.nav.volunteer}</button>
          </article>
          <article className="help-card">
            <Mail size={22} color="var(--forest-700)" />
            <h3>{t.ui.helpContact}</h3>
            <p>{t.ui.helpContactText}</p>
            <button type="button" className="btn-secondary" onClick={() => navigate('/contact')}>{t.nav.contact}</button>
          </article>
        </div>
      </div>
    </div>
  );
}

export default function NewsSection({ t, lang }) {
  const staleNews = peekNewsCache();
  const [articles, setArticles] = useState(staleNews || []);
  const [loading, setLoading] = useState(!staleNews);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let mounted = true;
    const stale = peekNewsCache();

    fetchNews()
      .then((data) => { if (mounted) { setArticles(data); setLoading(false); } })
      .catch(() => { if (mounted && !stale) { setLoadError(t.news.loadError); setLoading(false); } });

    return () => { mounted = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const featured = articles[0] || null;
  const sideArticles = articles.slice(1, 4);

  return (
    <>
      <section className="news-section">
        <div className="container">
          <PageHeader as="h2" eyebrow={t.news.badge} title={t.news.title} subtitle={t.news.subtitle} />

          {loading && (
            <div className="card-grid">
              {[1, 2, 3].map((k) => <div key={k} className="skeleton" style={{ height: 220 }} />)}
            </div>
          )}

          {!loading && loadError && (
            <EmptyState error icon={<Newspaper size={28} />} title={t.news.loadError} />
          )}

          {!loading && !loadError && articles.length === 0 && (
            <EmptyState
              icon={<Newspaper size={28} />}
              title={t.news.empty}
              text={t.news.subtitle}
            />
          )}

          {!loading && !loadError && articles.length > 0 && (
            <div className={`news-grid${articles.length === 1 ? ' is-single' : ''}`}>
              <FeaturedCard article={featured} lang={lang} t={t} />
              {sideArticles.length > 0 && (
                <div className="news-side">
                  {sideArticles.map((article) => (
                    <SmallCard key={article.id} article={article} lang={lang} t={t} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
      <HelpBand t={t} />
    </>
  );
}
