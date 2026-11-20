import { NewsData } from '@/data/data';

// Everything on this page comes from NewsData (data/data.jsx). Add a story there and it
// shows up here: newest by date first, grouped by year, the newest one featured.

// Dates are written by hand ("Sept 17, 2025", "August 03, 2022"): normalise the month.
const parseDate = (s = '') => {
  const t = Date.parse(s.trim().replace(/^Sept\b/i, 'Sep'));
  return Number.isNaN(t) ? 0 : t;
};

const fmt = (t) =>
  t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const stories = NewsData.map((n) => {
  const time = parseDate(n.date);
  return {
    id: String(n.id),
    title: n.headLine,
    source: (n.newsSource || '').trim(),
    href: n.postLink,
    image: n.postimage || null,
    time,
    date: fmt(time) || n.date,
    year: time ? new Date(time).getFullYear() : null,
  };
}).sort((a, b) => b.time - a.time);

export const [latest] = stories;

// Year groups for the timeline (the featured story is still listed in its year).
export const years = [...new Set(stories.map((s) => s.year))].map((year) => ({
  year,
  items: stories.filter((s) => s.year === year),
}));

// Publications, most frequent first, for the hero ticker.
export const outlets = Object.entries(
  stories.reduce((acc, s) => ({ ...acc, [s.source]: (acc[s.source] || 0) + 1 }), {})
)
  .sort((a, b) => b[1] - a[1])
  .map(([name]) => name);

const first = stories[stories.length - 1];
export const totals = [
  { value: stories.length, prefix: '', suffix: '', label: 'Stories' },
  { value: outlets.length, prefix: '', suffix: '', label: 'Publications' },
];
// Shown as text, not counted up: "2022–2025".
export const span = first && latest && first.year !== latest.year ? `${first.year}–${latest.year}` : `${latest?.year || ''}`;

export const hero = {
  eyebrow: 'In the news',
  title: [['ClanConnect'], ['in the press', 'bold']],
  text: 'What business and marketing publications have written about ClanConnect, our models for brands and creators, and the influencer marketing industry.',
};
