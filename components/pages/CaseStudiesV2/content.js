import { caseStudyData } from '@/data/data';
import { parseViews, brandName } from '../HomeV2/content';

// Everything on this page comes from caseStudyData (data/data.jsx): publish a case
// study there and it appears here, in the totals, filters and (if biggest) the feature.

// `img` on some entries is a brand logo, so photos come from `images` and the
// influencer thumbnails only, skipping anything that looks like a logo.
const isPhoto = (src) => src && !/logo/i.test(src);
const photosOf = (c) =>
  [...new Set([...(c.images || []).map((i) => i.img), c.inflImg, c.inflImg1].filter(isPhoto))];

// Newest first, like the old listing.
export const cases = caseStudyData.caseStudyList
  .slice()
  .reverse()
  .map((c) => {
    const brand = c.brand || brandName(c.title);
    return {
      id: c.id,
      brand,
      // Headline-style titles keep the headline as a subtitle.
      headline: c.title !== brand && brand !== c.title.replace(/\b\w/g, (x) => x.toUpperCase()) ? c.title : null,
      category: c.category || '',
      views: c.views || null,
      viewsN: parseViews(c.views),
      er: c.engagementRate || null,
      cpv: c.cpv || null,
      creators: Number(c.influencersCount) || null,
      logo: c.logoImg ? { src: c.logoImg, srcSet: [c.logoImg2x && `${c.logoImg2x} 2x`, c.logoImg3x && `${c.logoImg3x} 3x`].filter(Boolean).join(', ') } : null,
      photos: photosOf(c),
      href: `/case_studies/case_study_detail/${c.id}`,
    };
  })
  .filter((c) => c.photos.length);

const totalViews = cases.reduce((s, c) => s + c.viewsN, 0);
export const totals = [
  { value: Math.floor(totalViews / 1e6), prefix: '', suffix: 'M+', label: 'Views generated' },
  { value: cases.length, prefix: '', suffix: '', label: 'Published campaigns' },
  { value: cases.reduce((s, c) => s + (c.creators || 0), 0), prefix: '', suffix: '+', label: 'Creators involved', format: true },
];

// Filters: every category that has a case study, biggest first. Uncategorised ones show under All.
export const categories = [
  { key: 'All', count: cases.length },
  ...Object.entries(
    cases.reduce((acc, c) => {
      if (c.category) acc[c.category] = (acc[c.category] || 0) + 1;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({ key, count })),
];

// The most-viewed campaign gets the feature slot.
export const featured = [...cases].sort((a, b) => b.viewsN - a.viewsN)[0];

// Hero wall: one photo per campaign, dealt into three columns.
const wall = cases.map((c) => ({ src: c.photos[0], alt: '' }));
export const wallColumns = [0, 1, 2].map((col) => wall.filter((_, i) => i % 3 === col));

export const hero = {
  eyebrow: 'Case studies',
  title: [['Campaigns that'], ['moved the needle', 'bold']],
  text: `Real campaigns run on ClanConnect, with the creators, the content and the numbers behind them. ${Math.floor(totalViews / 1e6)}M+ views and counting.`,
};
