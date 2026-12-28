import { useEffect, useRef, useState } from 'react';
import { Droplets, Users, TreePine, Sprout, GraduationCap, BookOpen, MapPin } from 'lucide-react';
import PageHeader from './PageHeader';

const STATS = [
  { Icon: Droplets, value: 700, suffix: '+', key: 'water' },
  { Icon: Users, value: 220, suffix: '', key: 'families' },
  { Icon: TreePine, value: 300, suffix: '', key: 'trees' },
  { Icon: Sprout, value: 20, suffix: '', key: 'nurseries' },
  { Icon: GraduationCap, value: 150, suffix: '', key: 'youth' },
  { Icon: BookOpen, value: 200, suffix: '', key: 'students' },
  { Icon: MapPin, value: 4, suffix: '', key: 'municipalities' },
];

function useCountUp(target, started) {
  const reduce = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started || reduce) return undefined;
    let startTime = null;
    const duration = 1400;
    let frameId;
    const frame = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setCount(Math.round(eased * target));
      if (progress < 1) frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [target, started, reduce]);
  if (started && reduce) return target;
  return count;
}

function StatCard({ stat, label, started }) {
  const count = useCountUp(stat.value, started);
  const { Icon } = stat;
  return (
    <div className="stat-card">
      <div className="stat-icon"><Icon size={22} strokeWidth={1.8} /></div>
      <div className="stat-value">{count}{stat.suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function StatsSection({ t }) {
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="stats-section">
      <div className="container">
        <PageHeader as="h2" eyebrow={t.stats.badge} title={t.stats.title} />
        <div className="stats-grid">
          {STATS.map((stat) => (
            <StatCard
              key={stat.key}
              stat={stat}
              label={t.stats.items[stat.key]}
              started={started}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
