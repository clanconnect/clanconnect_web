import { caseStudyData, caseStudyDetailData } from '@/data/data';
import { brandName } from '../HomeV2/content';

// Shapes one entry of caseStudyDetailData (data/data.jsx) for the detail page, joined
// with its listing entry (caseStudyList) for the short brand name and category.

const listEntry = (id) => caseStudyData.caseStudyList.find((c) => String(c.id) === String(id));
const isPhoto = (src) => src && !/logo/i.test(src);

// "4.9 M+" -> { prefix, value: 4.9, decimals: 1, suffix: ' M+' }, so it can count up.
const parseStat = (raw, name) => {
  const m = String(raw).match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
  if (!m || name === 'Duration') return { text: String(raw) }; // "45 Days" reads better than a count-up
  const num = m[2].replace(/,/g, '');
  return {
    prefix: name === 'CPV' ? '₹' : m[1],
    value: parseFloat(num),
    decimals: (num.split('.')[1] || '').length,
    suffix: m[3].replace(/\s+/g, ''), // "4.9 M+" / "17M +" -> "M+"
  };
};

const STAT_LABELS = { CPV: 'Cost per view', Influencer: 'Influencers' };
const STAT_ORDER = ['Views', 'Engagement Rate', 'Engagement', 'Likes', 'CPV', 'Influencers', 'Influencer', 'Duration'];
const STAT_ICONS = {
  Views: 'bi-eye',
  'Engagement Rate': 'bi-heart',
  Engagement: 'bi-chat-heart',
  Likes: 'bi-hand-thumbs-up',
  CPV: 'bi-currency-rupee',
  Influencers: 'bi-people',
  Influencer: 'bi-person',
  Duration: 'bi-calendar-event',
};

const STORY_ICONS = { Objective: 'bi-bullseye', Strategy: 'bi-compass', Deliverables: 'bi-camera-reels', Impact: 'bi-graph-up-arrow' };

const platformOf = (url = '') => (/youtu/.test(url) ? 'youtube' : /instagram/.test(url) ? 'instagram' : 'link');

export const shapeCaseStudy = (d) => {
  const list = listEntry(d.id);
  const names = Object.fromEntries((d.brandPost || []).map((p) => [p.link, p.influencerName]));
  return {
    id: d.id,
    headline: d.brandName,
    brand: list ? list.brand || brandName(list.title) : d.brandName,
    category: list?.category || '',
    hashtag: d.brandHashtag || '',
    logo: d.logoImg
      ? { src: d.logoImg, srcSet: [d.logoImg2x && `${d.logoImg2x} 2x`, d.logoImg3x && `${d.logoImg3x} 3x`].filter(Boolean).join(', ') }
      : null,
    photos: [...new Set((d.images || []).map((i) => i.img).filter(isPhoto))],
    stats: (d.brandbox || [])
      .filter((b) => b && b.brandBoxCount)
      .sort((a, b) => STAT_ORDER.indexOf(a.brandBoxName) - STAT_ORDER.indexOf(b.brandBoxName))
      .map((b) => ({
        key: b.brandBoxName,
        label: STAT_LABELS[b.brandBoxName] || b.brandBoxName,
        icon: STAT_ICONS[b.brandBoxName] || 'bi-bar-chart',
        ...parseStat(b.brandBoxCount, b.brandBoxName),
      })),
    // Objective / Strategy / Deliverables / Impact. The copy may contain <strong>/<br/> (our own data).
    story: (d.brandInfo || []).map((s) => ({
      key: s.brandInfo_id,
      title: s.brandInfoTitle,
      icon: STORY_ICONS[s.brandInfoTitle] || 'bi-dot',
      html: s.brandInfoDescription1 || '',
    })),
    posts: (d.feedURL || [])
      .filter((f) => f.url && f.img)
      .map((f) => ({ key: f.id, url: f.url, img: f.img, platform: platformOf(f.url), creator: names[f.url] || null })),
  };
};

// Previous / next in data order, wrapping round at either end.
export const neighbours = (id) => {
  const all = caseStudyDetailData;
  const i = all.findIndex((c) => String(c.id) === String(id));
  const pick = (j) => shapeCaseStudy(all[(j + all.length) % all.length]);
  return { prev: pick(i - 1), next: pick(i + 1) };
};
