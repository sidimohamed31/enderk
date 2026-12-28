import { Fragment, useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle, Film, Image as ImageIcon, Info, MapPin, X } from 'lucide-react';
import { fetchProjects, peekProjectsCache } from '../lib/projectsApi';
import { getRegionLabel, groupProjectsByRegion } from '../data/projectsData';
import { localize } from '../lib/localize';
import PageHeader from './PageHeader';
import EmptyState from './EmptyState';

// Real Mauritania outline path from simplemaps.com (CC-licensed)
// viewBox: 0 0 1000 1000
const MAURITANIA_PATH =
  'M653 45.5l13.4 8.8 13.3 8.8 13.4 8.8 13.3 8.8 13.4 8.8 13.3 8.8 13.4 8.8 13.3 8.7 13.3 8.8 13.4 8.7 13.3 8.8 13.4 8.7 11.3 7.4 11.3 7.4 11.3 7.3 9.7 6.3 1.6 1.1 8.2 5.3 11.7 8 11.7 8 11.7 8 11.7 7.9-14.9 0-15 0.1-14.9 0-14.9 0-15 0-14.9 0-14.9 0-15 0 0.7 5.9 0.6 5.9 0.7 6 0.6 5.9 0.7 5.9 0.6 5.9 0.7 5.9 0.6 5.9 0.7 6 0 0.4 0.5 4.6 1.1 10 1.1 10.1 0.4 4.5 1 8.9 0.9 8.9 1 8.9 1 8.9 0.9 8.9 1 8.8 0.2 1.9 0.7 7 1 8.8 0.9 8.8 1 8.8 0.9 8.9 1 8.8 0.9 8.8 1 8.8 0.9 8.7 1 8.8 0.9 8.8 1 8.8 0.9 8.7 1 8.8 0.9 8.7 1 8.7 0.9 8.8 1 8.7 0.5 4.2 1 9.3 1 9.3 0.4 4.2 0.9 7.8 1 9 0.9 9 1 9 1 8.9 1 9 0.9 9 1 8.9 1 9 1 9.8 0.4 4.2 0.4 4.1 0.5 4.2 0.4 4.2 0.7 6.6 0.7 6.6 0.7 6.6 0.7 6.6 0.6 6.6 0.7 6.6 0.7 6.6 0.7 6.6 0.7 6.6 0.7 6.6 0.7 6.6 0.6 6.5 0.7 6.4 0.7 6.4 0.7 6.4 0.6 6.4 0.7 6.4 0.7 6.4 0.6 6.3 0.7 6.4 0.7 6.4 0.6 6.4 0.7 6.3 0.7 6.4 0.6 6.3 0.7 6.4 0.7 6.4 0.6 6.3 0.3 2.8 0.6 1.2 0.6 1.1 2.7 1.8 2.4 1.8 3 2 2.7 1.9 2.8 1.9 2.7 1.9 0.3 0.4 0.3 0.3 0.1 0.5 0 0.4-0.3 2.1-1.3 6.6-1.2 6.7-1.2 6.6-1.3 6.7-1.2 6.8-1.3 6.8-1.3 6.8-1.2 6.8-0.1 0.3 0 0.3-0.1 0.1 0 0.3-0.1 0.3 0 0.1 0 0.1-0.1 0-0.1 0-0.1 0-10.6 0-9.1 0-4.2 0-4.6 0-4.9 0-5.2-0.1-9 0-6.7 0-3 0-10.2 0-10.6 0-11 0-11.3 0-11.5 0-11.5 0-11.6 0-11.5 0-11.2 0-11.1 0-10.6 0-10.2 0-9.7 0-9 0-5.7 0-5.4 0-5 0-4.6 0-6.2 0-1.1 0-8.2 0-2.4 0-11.6 0 0.4-6.4 0.9-4.8-0.2-2.3-1.6-0.7-1.3 0.8-4.2 5-1 1.9 0 2 1.1 4.4 0.8 3.9-16.7 0.7-3.3 0.7-1.4 0.6-3.8 2.2-2.5 0.7-7.9-0.7-7.8 1.1-2.7-0.1-1.6-0.4-2.5-1.6-1.3-0.7-0.6 0-1.2 0.2-0.6 0-5.8-2.3-0.9-0.1-3.2 0.2-1.9-0.3-6.9-0.2-1 0.2-1.3-0.3-1.1 0.2-2.3 0.8-0.2 0.1-1.3 0.1-2.8 0-4.1-0.6-1.1 0-0.7 0.8-0.3 1.3 0.1 2.9-0.5 1.5-0.5 0.5-1.1 0.6-0.8 1.2-0.5 0.1-0.7 0-0.7 0.2-1.1 1.1-0.5 1.2-0.7 2.5-0.7 1.2-1.8 1.7-0.6 1.2-1.1 3.9-0.6 1.2-2.2-3.4-2.5-2.5-1.8-3.6-2.2-2.2-17.1-12.6-1.3-1.5-6.2-9.1-1.7-1.5-1.6-0.6-3.8-0.8-0.6 0-0.2 0.1 0.1 0.3 0.2 0.2 0.2 0.2 0.3 0.1 0.1 0.4 0.1 0.3-0.1 0.4-0.1 0.4-0.6 0.6-0.8 0.4-1.8 0.6-1.1 0.6-2.4 2.6-2 1-1.8-0.1-1.8-0.6-0.3-0.1-1.7-0.2 0 2.4-0.2 0.7-1.7 1.9-0.9 2.3-1 4.9-2.3 4.9-0.3 1.1-0.3 3.4-1.3 3.7-0.2 1.5 0.1 0.6 0.2 1-0.1 0.7-0.8 2.8-0.1 2.1-0.1 0.4 0.6 0.5 0.5-0.2 0.3-0.3 0.5 0 0.7 0.6 0.5 0.8 0.2 1-0.1 1.3-0.5 1.1-0.4 1.2-0.3 2.5 0 0.5 0.2 0.3 0.5 0.6 0 0.5-0.4 0.2-0.5 0.2-0.2 0.1-0.3 0.3-0.3 0.4-0.4 0.4-0.2 0.7-0.6 0.9-1 0.9-1.2 0.6-2.7 0.6-1 0.9-1.6 2.2-1.1 0.8-1.4 0.4-1.3 0-1.3-0.3-0.5 0.3-0.3 1.1-0.6 0.8-0.7-0.3-2.9-2.6-1-0.6-1.4 0.3-2.9 1-1.5 0.2-1.5-0.2-1.1-0.6-3.8-2.9-4.2-2-1.2-1-2.3-2.8-0.9-0.5 0-0.8-1.6-5.5-0.3-0.7-0.6-0.7-0.7-0.4-1.6-0.4-0.7-0.4-1.2-0.9-3.7-2.2-0.9-1.1-0.5-0.5-0.7-0.3-1 0.2-2.1 0.7-0.7 0.1-0.1 0-1.8-0.8-2-1.9-0.5-0.6-1.7-0.5-0.1-0.2-0.2-0.6 0-0.6 0.3-1.8 0-0.5-0.2-0.6-0.3-0.4-0.6-0.5-0.7-0.2-0.7 0-1.5 0.3-0.6 0-0.6-0.2-0.6-0.5-1.5-1.5-0.4-0.9 0.7-0.5 2.3 0.2 1.1-0.2 0.3-0.9-0.4-1.2-0.9-0.9-4-2.7-0.8-0.9-0.6-1.1-0.2-1.1 0-2.4-0.1-0.5-0.3-0.5-0.7-0.9-0.2-0.5-0.3-2-0.2-0.6-0.5-0.5-1-0.5-1.1 0.2-1 0.5-0.9 0.7-1 0.7-0.9 0.1-2.1-0.5-0.4-0.3-0.2-0.7-0.2-0.6 0-0.6 0.4-2.6-0.2-1-0.4-0.8-0.8-0.7-0.8-0.5-1.6-0.4-0.4-0.2-1.3-0.9-0.5-0.2-1-0.1-2 0.4-1 0-0.6-1.7-0.1-0.6 0-0.6 0.3-0.6 1-1.6 0.1-0.5-0.1-0.5-0.2-0.6-0.8-1.1-0.5-0.5-0.5-0.5-1-0.6-0.5-0.3-0.4-0.5 0-0.6 0.1-0.6 0.2-0.6 0.2-0.6 0-1.4-0.4-1.1-0.6-1.1-1.2-1.5-0.3-0.4-0.1-0.5 0-0.5 0.2-1.2 0.1-0.6-0.2-0.6-0.4-0.5-1.7-1.3-0.6-0.7-0.5-0.6-0.4-0.8-0.9-2.3-0.1-0.6-0.1-1.2-0.2-0.5-0.4-0.5-1.8-1.3-0.4-0.4-0.5-0.9-0.3-0.4-1.1 0-2.4 0.9-0.7-0.5 0.1-1 1.2-2.2-0.2-1-0.4 0-0.4 0-0.4 0.1-0.9 0.4-3.5 0.7-2.1 0.9-0.5 0.2-0.2 0-1.3 0-0.4 0.1-1.8 1-0.5 0.1-0.4-0.1-0.2-0.1-0.4-0.4-0.2-0.1-0.4-0.1-0.2-0.1-0.1-0.1-0.1-0.3-0.1-0.1-0.3-0.2-0.7-0.3-0.3-0.2-0.2-0.7 0.3-1 0.4-1.1 0.1-0.9-0.6-0.1-0.7 0-0.5 0.2-0.6 0.3-0.5 0.5-1.2 1.8-0.5 0.5-1.1 0.8-1.1 0.7-0.5 0.2-0.6 0-0.5-0.1-0.6-0.4-0.6-0.5-0.4-0.7-0.3-0.6-0.6-1.9-0.3-0.6-0.5-0.5-1-0.8-0.6-0.3-2.6-0.8-1.2-0.6-0.2-1.1 0.3-1.3 0-0.6-0.3-0.6-0.7-0.9-0.1-0.5 0.1-0.6 0.4-1 0-0.5-0.4-0.5-0.6-0.4-1.4-0.5-0.6-0.4-1.1-1.4-0.5-0.4-2.2-1.3-4-3.7-2.3-2.7-1.6-1.1-0.5-0.4-1.1-1.6-0.6-0.3-0.8-0.1-1.6-0.1-0.7-0.4-0.3-0.5-0.1-1.3-0.2-0.5-0.7-0.3-2.6 0.2-0.6-0.3-0.1-0.5 0.3-1.4 0.1-0.7-0.3-0.6-0.6-0.3-4.2-1.7-1.3 0.1-0.7 0.2-1.8 1.1-0.6 0.3-0.7 0.2-0.8 0.1-0.7 0-2.7-0.6-0.7 0-2.9 0.8-0.7 0-0.8-0.1-1.8-0.9-0.6-0.2-0.7 0.1-2.3 0.6-0.8 0-11.5-0.8-2 0.5-1.3-0.2-0.7-0.9-0.5-1-0.1-0.1-0.8-1-0.8-0.4-1.5 0.7-0.7 0.4-0.4 0.7-0.3 1-0.1 0.4-0.3 0.5-0.5 0.3-0.4 0.2-0.5 0-0.5-0.1-0.7-0.7-0.6-0.8-0.6-0.7-0.9-0.3-1 0.3-0.6 0.7-0.1 0.9 0.4 0.9 1.1 1.1 0.2 0.4 0 0.6-0.3 0.4-0.5 0.2-1.4 0.6-7.2 1.1-1.1 0.1-3.2-0.5-2.2 0-1 0.3-2.9 1.2-0.9 0.2-1 0-0.8-0.3-0.5-0.7-0.4-0.7-0.6-0.5-1-0.1-1 0.4-0.8 0.8-1.7 2.3-0.6 0.6-0.8 0.4-1 0.1-2.9-0.6-1.1 0.2-0.8 0.5-1.4 1.4-1 0.6-1 0.3-1 0.1-1.1-0.3-1.6-0.8-0.5-0.1-2.2-0.2-3.1-1-1 0-1.7 0.3-0.6 0-2.3-0.6-1 0.1-2.7 1.2-0.5 0.1-0.4 0-0.9-0.4-0.5-0.1-0.5 0.1-0.5 0.2-0.5 0.4-1.6 0.2-1.5-0.2-1.4-0.6-1.1-1.3-0.8-1.2-0.5-0.5-0.7-0.4-0.8-0.2-0.8 0.2-0.8 0.4-2 1.4-0.7 0.3-0.7 0.1-0.8 0-2.2-0.4-1.5 0.3-1.5 0.9-1.2 1.2-1 1.3-0.5 1.3-0.3 2.8-2.8 11.9-0.3 0.8-0.4 0.7-1.1 0.7-2.4 0.6-1 0.9-0.5 1.4-0.3 4.8-1.2 2.8-0.9 3.1-0.4 0.8-0.2 7.6-0.6 3.9-1.6 2.6 1.1-11.8-0.2-6.2-0.6-14.1 0.6-4.6 0.5-1.3 1.9-3.6 0.5-3.5 0.6-1 0.7-1.9 0-7.6 0.5-3 5.4-13.9 1.5-2.4 1-4.7 1.1-2.4 3.3-4.6 5.7-12.6 0.4-1.7 1-1.3 6.3-20 2-8.6 0.5-9.5 1.2-11.3-0.8-12.9-2.3-24.3-0.7-2.5-3.5-7.8-1.6-8.8-1.1-2.9 0.6-1.7-0.2-1.9-2.6-9.9-0.4-1-1.9-4.6-3-5-3.9-4.6-1.3-1.2-0.3-0.2-0.2-0.5-0.6-0.1-0.6-0.1-0.6-0.3-1.2-0.7-2.6-0.8-1.1-0.7-0.5-0.8-1.1-3-0.2-1.3-0.7-1.3-1.3-1.2-0.8-1 0.9-1.2 3.9 1.1 3.8-0.5 3.3-1.9 2.4-3.1 1.6-2.7 0.4-1.4 0.6-1 0.1-0.4-0.2-0.5-0.4-0.3-0.5 0-0.2 0.2-0.3 0-3.8 4.2-1.9 1.5 2.8-5.9-1 0.5-2.7 2.3-1 1.1-0.4 0.7-0.4 0.8-0.2 0.8 0.4 0.9 0 0.4-0.6 1.4-0.2 0.6-0.1 0.3-0.4 0.1-0.5 0-0.3-0.1-0.3-0.2-0.1-0.1 0-0.2-0.1-0.5-0.1-0.5 0-1.8 0.1-0.6 0.6-1.1 1.8-1.9 0.4-1.2 0.2-1.5 0.7-0.7 0.9-0.6 1-0.9 6.4-9.8 0.4-0.4 0.5-0.2 0.4-0.4 0.1-0.7 0.1-1.4 0.2-0.6 0.4-0.2 0.2-0.3 1.1-1.3 0.4-0.4 0-0.8-0.2-0.6-0.3-0.6-0.5-0.4 0.5-0.5 0.4-0.6 0.1-0.6 0-0.8-1.1 0.6-0.4 0.4-0.2-1.1 1-1.8-0.3-1-1.3-0.8-0.8 0.6-0.5 1.1-0.2 0.5-1.1 0.7-0.5-0.3 0-0.9 0.2-0.9 0.4-0.8 0.4-0.6 4-4.1 1.1-1.7 0.6-2.2-0.3-1.7-2-3.7-0.9-1.9 0.5 0 0.5 0 0.5-0.2 0.4-0.4 1.4-2.3 0.6-1.4 0.2-1.4-0.1-1.3-0.5-1.1-1.9-3-0.4-0.2-1-0.1-0.6-0.3-0.3-0.7-0.2-0.7-0.3-0.3-1.1-0.6-1.9-4.8-0.6-0.6-0.6-0.4-0.4-0.5-0.2-0.7 0.2-0.3 0.4-0.1 0.2-0.2-0.1-0.4-0.2-0.3-0.4-0.9-0.3-1.3-2.6-6.7-0.6-1-1-0.4-0.6-0.9-0.1-1.8-0.3-1.3-1.1 0.5-1.4-0.9 0-0.5 3.1-0.9 0.9-0.4-1.4-0.2-2.4 0.4-1.1-0.2-0.9-1.2 0.5-0.5-1-2-0.4-0.3-1.5-0.7-0.4 3.2 0.5 7-1 2.7-0.6-1.1-0.9-0.8-1.7-1.1-0.6-0.6-0.8-1.7-0.7-0.9-0.8-0.6-2.1-1.1-0.5-0.5-0.1-0.8 0.3-0.4 0.4-0.1 0.3-0.2 0-0.6-0.4-0.6-0.1-0.5-0.3-1.1-0.8-0.9-1.9-1.5-0.2-0.5 0-1.4-0.3-0.6-1.1-1.2-0.8-3.4-0.4-0.8-0.7-0.9-0.4-1.1-0.3-1.1-0.2-1.1-0.2 0.4-0.5 0.3-0.2 0.3-1-1-0.3-1.1-0.2-1.1-0.4-1.3-0.4-0.5-0.6-0.5-0.6-0.7-0.2-1-0.4-0.7-1.6-2.3-0.3-1-0.2-1-0.3-1.1-0.9-2.1-1.3-1.6-0.9 0.6-1.7 3.3-2.9 3.9-0.7 0.6-0.4 0.9 0.5 1.2 0.8-0.3 0 1.2-0.4 2.6-0.1 2.4-0.3 0.6-0.6 0.4-1.6 0.5-0.6 0.6 0 0.6 0.3 0.6 0.7 0.7 0.5 1.2 0 0.4-0.1 0.9-0.6 3.1-0.6 1.5-0.7 0.8-1.6-7.7 0.3-2.2 1.5-6.6 0.5-2.3 2.8-8.2 1.3-7 1.2-6.3 0.7-0.6 7.8 0 2.8 0 7.8 0 12.3 0 15.9 0 18.8 0 20.9 0 22.5 0 23.1 0 23.2 0 22.4 0 2.1 0 18.9 0 18.7 0 15.9 0 12.3 0 7.8 0 2.8 0 9.9 0-0.7-11.7-0.4-6.3-1.9-30-1.1-18.2-1.2-18.3-0.8-4.7-3.3-9.4-0.7-4.7 0.9-4.9 2.2-4.6 5.7-8.2 1.3-1.7 6.8-4.7 8.4-5.8 7.3-5.1 4.2-2.9 4.1-1.5 11.4-1.6 2.4-0.7 14.8-7.1 6.9-1.9 0.9-1.2 0.2-2.5 0-6 0-5.5 0-5.6 0-5.6 0-5.5 0-5.6 0-5.6 0-5.6 0-5.6 0-5.6 0-5.6 0-5.5 0-5.6 0-5.6 0-5.7 0-5.6 0-5.6 0-5.6 0-5.6 0-5.6 0-5.7 0-5.6 0-5.6 0-5.7 0-5.6 0-5.7 0-5.6 0-5.7 0-5.6 0-5.7 0-5.6 0-5.7 0-5.7 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.7 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.8 0 6.7 0 6.8 0 6.8 0 6.8 0 5.7 0 1.4-0.4 0.4-0.9 0-3.4 0-1.1 0-2.9 0-4.5 0-5.9 0-7 0-7.8 0-8.4 0-8.6 0-8.7 0-8.3 0-7.9-0.1-7 0-6 0-4.5 0-3 0-1z';

function formatProjectDate(value, lang) {
  if (!value) return '';

  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;

  const locale = lang === 'ar' ? 'ar' : lang === 'fr' ? 'fr-FR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

// Tracks a media query so we can render a different layout on phones
function useIsMobile(query = '(max-width: 768px)') {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (event) => setMatches(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export default function ProjectMap({ t, lang }) {
  const staleProjects = peekProjectsCache();
  const [projects, setProjects] = useState(staleProjects || []);
  const [selectedProjectId, setSelectedProjectId] = useState(staleProjects?.[0]?.id || null);
  const [activeMedia, setActiveMedia] = useState(null);
  const [hoveredRegionId, setHoveredRegionId] = useState(null);
  const [isLoading, setIsLoading] = useState(!staleProjects);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const stale = peekProjectsCache();

    fetchProjects()
      .then((data) => {
        if (!isMounted) return;
        setProjects(data);
        setSelectedProjectId((id) => id || data[0]?.id || null);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        if (!stale) {
          setError(t.map_ui.errorText);
          setIsLoading(false);
        }
      });

    return () => { isMounted = false; };
  }, [t.map_ui.errorText]);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) || null,
    [projects, selectedProjectId],
  );

  const groupedProjects = useMemo(() => groupProjectsByRegion(projects), [projects]);

  const getLabel = (pin) => {
    if (lang === 'ar') return pin.label_ar;
    if (lang === 'fr') return pin.label_fr;
    return pin.label_en;
  };

  const selectProject = (project) => {
    setSelectedProjectId(project.id);
    setActiveMedia(null);
  };

  const isMobile = useIsMobile();

  const renderDetail = () => {
    if (!selectedProject) return null;
    return (
      <div className="card detail-card animate-fade-in">
        <button
          type="button"
          className="icon-btn detail-close"
          onClick={() => setSelectedProjectId(null)}
          aria-label={t.map_section.close}
        >
          <X size={16} />
        </button>

        <div>
          <span className="eyebrow">
            {getRegionLabel(selectedProject.regionId, lang)} • {localize(selectedProject, 'category', lang)}
          </span>
          <h3 style={{ fontSize: '1.4rem', marginTop: 8 }}>{localize(selectedProject, 'title', lang)}</h3>
          {selectedProject.projectDate && (
            <p className="meta-row" style={{ marginTop: 8 }}>
              <Calendar size={14} />
              {t.map_ui.projectDate}: {formatProjectDate(selectedProject.projectDate, lang)}
            </p>
          )}
        </div>

        <p style={{ color: 'var(--text-secondary)' }}>{localize(selectedProject, 'description', lang)}</p>

        <div className="impact-box">
          <CheckCircle size={18} style={{ color: 'var(--forest-700)', flexShrink: 0 }} />
          <span>
            <strong>{t.map_section.impact_label}</strong>
            {localize(selectedProject, 'impact', lang)}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveMedia(activeMedia === 'video' ? null : 'video')}
            className="btn-primary"
            style={{ flex: 1 }}
          >
            <Film size={15} />
            {t.map_ui.watchVideo}
          </button>
          <button
            type="button"
            onClick={() => setActiveMedia(activeMedia === 'photos' ? null : 'photos')}
            className="btn-secondary"
            style={{ flex: 1 }}
          >
            <ImageIcon size={15} />
            {t.map_ui.photosCta}
          </button>
        </div>

        {activeMedia && (
          <div className="card" style={{ padding: 16, background: 'var(--forest-50)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong>{activeMedia === 'video' ? t.map_section.video_title : t.map_section.images_title}</strong>
              <button type="button" className="icon-btn" onClick={() => setActiveMedia(null)} aria-label={t.map_section.close}>
                <X size={13} />
              </button>
            </div>

            {activeMedia === 'video' ? (
              selectedProject.videoUrl ? (
                <div style={{ borderRadius: 10, overflow: 'hidden', position: 'relative', paddingTop: '56.25%', background: '#000' }}>
                  <video
                    src={selectedProject.videoUrl}
                    controls
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                  />
                </div>
              ) : (
                <p style={{ color: 'var(--text-secondary)' }}>{t.map_section.no_video}</p>
              )
            ) : (
              <div className="media-grid">
                {selectedProject.images.length > 0 ? (
                  selectedProject.images.map((img, idx) => (
                    <img
                      key={`${selectedProject.id}-${idx}`}
                      src={img}
                      alt={`${localize(selectedProject, 'title', lang)} ${idx + 1}`}
                      loading="lazy"
                      onClick={() => window.open(img, '_blank')}
                    />
                  ))
                ) : (
                  <p style={{ color: 'var(--text-secondary)' }}>{t.map_section.images_title}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <section id="map" className="page-section">
      <div className="container">
        <PageHeader title={t.map_section.title} subtitle={t.map_section.subtitle} />

        {isLoading ? (
          <EmptyState icon={<Info size={28} />} title={t.map_ui.loadingTitle} text={t.map_ui.loadingText} />
        ) : error ? (
          <EmptyState error icon={<Info size={28} />} title={t.map_ui.errorTitle} text={error} />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={<MapPin size={28} />}
            title={t.map_ui.emptyTitle}
            text={t.map_ui.emptyText}
            actions={(
              <>
                <a className="btn-primary" href="/volunteer">{t.nav.volunteer}</a>
                <a className="btn-secondary" href="/contact">{t.nav.contact}</a>
              </>
            )}
          />
        ) : (
          <div className="map-split">
            <div className="map-list">
              {projects.map((project) => {
                const isActive = selectedProject?.id === project.id;
                return (
                  <Fragment key={project.id}>
                    <button
                      type="button"
                      className={`project-card${isActive ? ' is-active' : ''}`}
                      onClick={() => selectProject(project)}
                    >
                      <div className="project-card-inner">
                        <div className="project-thumb">
                          {project.images[0] ? (
                            <img src={project.images[0]} alt="" loading="lazy" />
                          ) : (
                            <ImageIcon size={20} />
                          )}
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--forest-700)' }}>
                              {getRegionLabel(project.regionId, lang)}
                            </span>
                            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                              {project.images.length} {project.images.length === 1 ? t.map_ui.photo : t.map_ui.photos}
                            </span>
                          </div>
                          <h3 style={{ fontSize: '1.04rem', marginTop: 6 }}>{localize(project, 'title', lang)}</h3>
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                            {(() => { const d = localize(project, 'description', lang); return d.length > 130 ? `${d.slice(0, 130)}...` : d; })()}
                          </p>
                          <div className="chip-row">
                            <span className="chip">{localize(project, 'category', lang)}</span>
                            {project.projectDate && (
                              <span className="chip">
                                <Calendar size={12} /> {formatProjectDate(project.projectDate, lang)}
                              </span>
                            )}
                            {project.videoUrl && <span className="chip">{t.map_ui.video}</span>}
                          </div>
                        </div>
                      </div>
                    </button>
                    {isMobile && isActive && renderDetail()}
                  </Fragment>
                );
              })}
            </div>

            <div style={{ display: 'grid', gap: 16 }}>
              <div className="card map-canvas">
                <svg viewBox="0 0 1000 1000" width="100%" height="100%" style={{ maxWidth: 560, maxHeight: 560, overflow: 'visible' }} role="img" aria-label={t.map_section.title}>
                  <path
                    d={MAURITANIA_PATH}
                    style={{
                      fill: 'rgba(31, 92, 69, 0.12)',
                      stroke: 'rgba(31, 92, 69, 0.45)',
                      strokeWidth: 2.5,
                    }}
                  />
                  {groupedProjects.map(({ pin, projects: pinProjects }) => {
                    const isActive = selectedProject && selectedProject.regionId === pin.id;
                    const isHovered = hoveredRegionId === pin.id;
                    const highlight = isActive || isHovered;
                    const label = pinProjects.length > 1 ? `${getLabel(pin)} (${pinProjects.length})` : getLabel(pin);

                    return (
                      <g
                        key={pin.id}
                        onClick={() => selectProject(pinProjects[0])}
                        onMouseEnter={() => setHoveredRegionId(pin.id)}
                        onMouseLeave={() => setHoveredRegionId(null)}
                        style={{ cursor: 'pointer' }}
                      >
                        <circle
                          cx={pin.x}
                          cy={pin.y}
                          r={highlight ? 22 : 16}
                          fill={highlight ? 'rgba(31, 92, 69, 0.28)' : 'rgba(31, 92, 69, 0.14)'}
                          className="animate-pulse-ring"
                        />
                        <circle
                          cx={pin.x}
                          cy={pin.y}
                          r={highlight ? 12 : 8}
                          fill={highlight ? 'var(--forest-600)' : 'rgba(31, 92, 69, 0.7)'}
                          stroke="white"
                          strokeWidth="2"
                        />
                        <circle cx={pin.x} cy={pin.y} r={highlight ? 5 : 3} fill="white" />
                        {highlight ? (
                          <g>
                            <rect
                              x={pin.x - 70}
                              y={pin.y - 40}
                              width="140"
                              height="22"
                              rx="6"
                              fill="rgba(255, 255, 255, 0.95)"
                              stroke="var(--forest-600)"
                              strokeWidth="1.5"
                            />
                            <text
                              x={pin.x}
                              y={pin.y - 25}
                              textAnchor="middle"
                              fill="var(--forest-800)"
                              style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-sans)' }}
                            >
                              {label}
                            </text>
                          </g>
                        ) : (
                          <text
                            x={pin.x}
                            y={pin.y + 22}
                            textAnchor="middle"
                            fill="rgba(18, 53, 42, 0.7)"
                            style={{ fontSize: '9px', fontFamily: 'var(--font-sans)', pointerEvents: 'none' }}
                          >
                            {getLabel(pin)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {!isMobile && (selectedProject ? renderDetail() : (
                <EmptyState icon={<MapPin size={28} />} title={t.map_section.select_region} text={t.map_ui.selectHint} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
