import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Newspaper, Tag } from 'lucide-react';
import { fetchNewsArticle } from '../lib/newsApi';
import { localize } from '../lib/localize';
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

export default function NewsDetail({ t, lang }) {
  const { id } = useParams();
  const location = useLocation();
  const [article, setArticle] = useState(location.state?.article || null);
  const [loading, setLoading] = useState(!location.state?.article);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.article) return undefined;
    fetchNewsArticle(id)
      .then(setArticle)
      .catch(() => setError(t.news.notFound))
      .finally(() => setLoading(false));
    return undefined;
  }, [id, location.state, t.news.notFound]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  const isRTL = lang === 'ar';
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 0' }}>
        <div className="skeleton" style={{ height: 320, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 18, width: '40%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 18, width: '80%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 18, width: '70%' }} />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="container page-section">
        <EmptyState
          error
          icon={<Newspaper size={28} />}
          title={error || t.news.notFound}
          actions={<Link to="/" className="back-link"><BackIcon size={15} />{t.news.back}</Link>}
        />
      </div>
    );
  }

  const coverImage = article.images[0] || null;
  const extraImages = article.images.slice(1);
  const localCategory = localize(article, 'category', lang);

  return (
    <div>
      {coverImage ? (
        <div className="article-hero">
          <img src={coverImage} alt={localize(article, 'title', lang)} />
          <div className="article-hero-overlay" />
          <div className="container" style={{ position: 'absolute', top: 24, insetInline: 0 }}>
            <Link to="/" className="back-link on-dark">
              <BackIcon size={15} />
              {t.news.back}
            </Link>
          </div>
          <div className="article-hero-copy">
            <div className="container">
              {article.category && (
                <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
                  <Tag size={11} />
                  {localCategory}
                </span>
              )}
              <h1>{localize(article, 'title', lang)}</h1>
            </div>
          </div>
        </div>
      ) : (
        <div className="article-plain-hero">
          <div className="container" style={{ maxWidth: 760 }}>
            <Link to="/" className="back-link" style={{ marginBottom: 20 }}>
              <BackIcon size={15} />
              {t.news.back}
            </Link>
            <div className="meta-row" style={{ margin: '18px 0 12px' }}>
              {article.category && (
                <span className="badge"><Tag size={11} />{localCategory}</span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={13} />
                {formatDate(article.publishedAt, lang)}
              </span>
            </div>
            <h1 style={{ fontSize: 'var(--text-2xl)' }}>{localize(article, 'title', lang)}</h1>
          </div>
        </div>
      )}

      <article className="container article-body">
        {coverImage && (
          <div className="meta-row" style={{ marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid var(--border-color)' }}>
            {article.category && <span className="badge"><Tag size={11} />{localCategory}</span>}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={14} />
              {formatDate(article.publishedAt, lang)}
            </span>
          </div>
        )}

        {article.excerpt && (
          <p className="reading-text pull-quote">{localize(article, 'excerpt', lang)}</p>
        )}

        {article.body && (
          <div className="reading-text" style={{ whiteSpace: 'pre-wrap' }}>
            {localize(article, 'body', lang)}
          </div>
        )}

        {extraImages.length > 0 && (
          <div className="media-grid" style={{ marginTop: 36, gridTemplateColumns: extraImages.length === 1 ? '1fr' : undefined }}>
            {extraImages.map((img, i) => (
              <img
                key={img}
                src={img}
                alt={`${localize(article, 'title', lang)} — ${i + 2}`}
                loading="lazy"
                style={{ height: 'auto', aspectRatio: '4/3' }}
              />
            ))}
          </div>
        )}

        {article.videoUrl && (
          <video
            src={article.videoUrl}
            controls
            style={{ width: '100%', borderRadius: 16, maxHeight: 420, background: '#000', marginTop: 36 }}
          />
        )}

        <div style={{ marginTop: 48, paddingTop: 24, borderTop: '1px solid var(--border-color)' }}>
          <Link to="/" className="back-link">
            <BackIcon size={15} />
            {t.news.back}
          </Link>
        </div>
      </article>
    </div>
  );
}
