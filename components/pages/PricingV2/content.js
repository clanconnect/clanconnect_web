import { SubscriptionPlanFeaturesData } from '@/data/data';
import { faqs as homeFaqs } from '../HomeV2/content';
import { BASIC_FEATURES, PAID_FEATURES } from '../Pricing/BrandPlanCards';

export const LOGIN_URL = 'https://www.app.clanconnect.ai/login';

// Audience tabs, in the order and with the ?user_type= values of the previous page
// (creators first and by default; ?user_type=brand opens brands).
export const AUDIENCES = [
  { key: 'influencer', label: 'For Creators', icon: 'bi-camera-reels' },
  { key: 'brand', label: 'For Brands', icon: 'bi-briefcase' },
];
export const DEFAULT_AUDIENCE = 'influencer';

export const hero = {
  eyebrow: 'Pricing',
  title: [['Simple plans.'], ['Start free.', 'bold']],
  text: 'No hidden charges. Brands and creators both start on a free Basic plan and upgrade only when they need more.',
};

// Card highlights: the headline differences between Basic and Premium, condensed from
// the full lists in the comparison table below the cards.
export const highlights = {
  brand: {
    basic: ['Search up to 25 creators', '100 profile reports', '1 paid campaign brief', 'Campaign insights for 40 days'],
    paid: ['Unlimited search and profile reports', 'Unlimited paid and barter campaigns', 'Full, downloadable campaign reports', 'A dedicated Clan manager'],
  },
  influencer: {
    basic: ['Browse live brand briefs'],
    paid: ['Apply to paid and barter campaigns', 'Negotiate, sign agreements, get approvals', 'Audience demographics and engagement stats', 'GST-enabled invoicing'],
  },
};

// Comparison tables. Brands: the brand app's BASIC_FEATURES / PAID_FEATURES side by side.
const brandCompare = BASIC_FEATURES.map((group, g) => ({
  title: group.title,
  rows: group.rows.map((row, r) => ({ label: row.label, values: [row.value, PAID_FEATURES[g].rows[r].value] })),
}));

// Creators: the marketplace list from data.jsx. Entries without an icon are group
// headings; Basic includes only the first feature (as on the previous page), Premium
// and the free trial include them all.
const headingText = (t) => (typeof t === 'string' ? t : t?.props?.children);
const creatorCompare = SubscriptionPlanFeaturesData.influencer.basic_plan_features.reduce(
  (groups, f, i) => {
    if (!f.iconClassName) groups.push({ title: headingText(f.text), rows: [] });
    else groups[groups.length - 1].rows.push({ label: f.text, values: [i === 0, true] });
    return groups;
  },
  [{ title: 'Campaigns', rows: [] }]
);

export const compare = {
  brand: { columns: ['Basic', 'Premium'], groups: brandCompare },
  influencer: { columns: ['Basic', 'Premium & free trial'], groups: creatorCompare },
};

// Notes, word for word from the previous page.
export const notes = {
  brand:
    'ClanConnect is an influencer marketplace where we bring influencers and brands on a common plane in the most transparent manner.',
  influencer:
    'ClanConnect is an influencer marketplace where we bring influencers and brands on a common plane in the most transparent manner. The selection of influencers for campaigns is the sole prerogative of the brand and ClanConnect has no role in this. Also, it is advisable to have a minimum of 1000 followers/subscribers to apply for a campaign.',
};

// Pricing questions. Two come from the home page FAQ so the answers stay in one place.
const fromHome = (id) => {
  const f = homeFaqs.find((x) => x.id === id);
  return f && { id: `home-${id}`, q: f.q, blocks: [].concat(f.a).map((text) => ({ text })) };
};

export const faq = [
  fromHome('free'),
  {
    id: 'trial',
    q: 'Is there a free trial?',
    blocks: [
      {
        text: 'When a free trial is on offer in your country, it appears above as its own plan. It gives full access to every premium feature, needs no card and simply ends when the trial period is over.',
      },
    ],
  },
  {
    id: 'currency',
    q: 'Why are prices shown in my currency?',
    blocks: [
      {
        text: 'Prices follow where you are. Outside India, plans are shown in your local currency or in US dollars, and cover the Zap creator tools; the campaign marketplace features are for India.',
      },
    ],
  },
  fromHome('payments'),
].filter(Boolean);
