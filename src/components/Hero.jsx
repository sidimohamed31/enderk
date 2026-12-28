import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, Users } from 'lucide-react';

import hero1 from '../assets/hero-1.jpeg';
import hero2 from '../assets/hero-2.jpeg';
import hero3 from '../assets/hero-3.jpeg';
import hero4 from '../assets/hero-4.jpeg';

const backgroundImages = [hero1, hero2, hero3, hero4];

export default function Hero({ t, lang }) {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % backgroundImages.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, reduceMotion]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? backgroundImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % backgroundImages.length);
  };

  const slide = t.hero.slides[currentSlide];

  return (
    <section
      id="home"
      className="hero-section"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {backgroundImages.map((img, idx) => (
        <div key={img} className={`hero-slide${idx === currentSlide ? ' is-active' : ''}`}>
          <img
            src={img}
            alt=""
            width="1280"
            height="960"
            fetchPriority={idx === 0 ? 'high' : 'low'}
            loading={idx === 0 ? 'eager' : 'lazy'}
          />
          <div className="hero-overlay" />
        </div>
      ))}

      <div className="container hero-content">
        <div className="hero-copy">
          <div className="hero-badge">{t.title}</div>
          <h1 key={`title-${currentSlide}`} className="animate-fade-in-up">{slide.title}</h1>
          <p key={`desc-${currentSlide}`} className="animate-fade-in-up">{slide.text}</p>
          <div className="hero-actions">
            <button type="button" onClick={() => navigate('/volunteer')} className="btn-primary hero-cta">
              <Users size={18} />
              {t.hero.cta_volunteer}
            </button>
            <button type="button" onClick={() => navigate('/donate')} className="btn-light hero-cta">
              <Heart size={18} />
              {t.hero.cta_donate}
            </button>
          </div>
        </div>
      </div>

      <div className="hero-controls">
        <div className="container hero-controls-inner">
          <div className="hero-dots" role="tablist" aria-label={t.ui.slide}>
            {backgroundImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`hero-dot${idx === currentSlide ? ' is-active' : ''}`}
                aria-label={`${t.ui.slide} ${idx + 1}`}
                aria-current={idx === currentSlide ? 'true' : undefined}
                onClick={() => setCurrentSlide(idx)}
              />
            ))}
          </div>
          <div className="hero-nav">
            <button type="button" onClick={handlePrev} aria-label={t.ui.prevSlide}>
              {lang === 'ar' ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
            <button type="button" onClick={handleNext} aria-label={t.ui.nextSlide}>
              {lang === 'ar' ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
