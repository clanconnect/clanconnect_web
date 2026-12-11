import { STORE_LINKS } from '@/lib/storeLinks';
import { TestimonialData, TestimonialBrandData, caseStudyData, TabData, HomeBannerData, brandData } from '@/data/data';

const IMG = '/assets/images/home';
const CS = '/assets/images/case-studies';

export const APP_URL = 'https://app.clanconnect.ai';
export const DEMO_URL = 'https://www.app.clanconnect.ai/request-a-demo';

// Real ClanConnect creators only: every photo on the home page comes from a published
// campaign (see the case studies). Never use AI-generated or stock people here.
// Wording and figures from the live homepage (www.clanconnect.ai): "Go Live in less than
// 30 minutes!", "30+ insightful metrics". Influencer count updated to 100K+ (Dec 2026).
export const stats = [
  { value: 100, prefix: '', suffix: 'K+', label: 'Influencers' },
  { value: 30, prefix: '', suffix: '+', label: 'Insightful metrics' },
  { value: 30, prefix: '< ', suffix: ' min', label: 'To go live' },
];

// Live homepage copy (data/data.jsx HomeBannerData): "For Brands & Advertisers" and
// "For Influencers & Talent Partners" columns, and the creator-app highlights.
const bannerGroup = (key) => HomeBannerData.HomeBannerSlider.find((g) => g[key])?.[key] || [];
export const brandPoints = bannerGroup('brands');
export const influencerPoints = bannerGroup('influencers');
export const appPoints = bannerGroup('influencersNew');

// Same logo list as the live homepage's "Trusted by:" carousel (data/data.jsx brandData).
export const trustedBrands = brandData.map((b, i) => ({
  key: `${i}-${b.title}`,
  title: b.title,
  src: b.brandLogo,
  srcSet: [b.brandLogo2x && `${b.brandLogo2x} 2x`, b.brandLogo3x && `${b.brandLogo3x} 3x`].filter(Boolean).join(', ') || undefined,
}));

const featureIcons = {
  Free: 'bi-gift',
  Futuristic: 'bi-cpu',
  Versatile: 'bi-diagram-3',
  Transparent: 'bi-eye',
};
export const features = brandPoints.map((p) => ({
  key: p.bannerCaptionCenterTitle,
  icon: featureIcons[p.bannerCaptionCenterTitle] || 'bi-stars',
  title: p.bannerCaptionCenterTitle,
  text: p.bannerCaptionBottomTitle,
  link: p.bannerCaptionBottomAnchor ? { label: p.bannerCaptionBottomAnchor, to: '/our_business_models/1' } : null,
}));


// Testimonials, both real. Brands first: they are the buyers. Quotes over ~600
// characters are left out because they overflow the slide.
const cleanQuote = (q) => q.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
export const testimonialGroups = [
  {
    key: 'brands',
    label: 'Brands',
    items: TestimonialBrandData.filter((t) => t.content.length < 600).map((t) => ({
      id: `b${t.id}`,
      name: t.name,
      role: t.designation.trim(),
      avatar: t.personImg || t.logoImg,
      logo: t.logoImg,
      quote: cleanQuote(t.content),
    })),
  },
  {
    key: 'creators',
    label: 'Influencers',
    items: TestimonialData.filter((t) => t.content.length < 260).map((t) => ({
      id: `c${t.id}`,
      name: t.name,
      role: `Creator · @${t.instaName}`,
      avatar: t.logoImg,
      quote: cleanQuote(t.content),
    })),
  },
];


// Creator Community marquee. Photos are cropped (480x620) from campaign stills already
// on the site -- swap in studio portraits when available.
const COMM = `${IMG}/community`;
export const community = [
  { key: 'aparna', src: `${COMM}/aparna.jpg`, tone: 'teal', alt: 'Creator smiling at the camera' },
  { key: 'skinn', src: `${COMM}/skinn-creator.jpg`, tone: 'orange', alt: 'Creator holding a fragrance' },
  { key: 'sanjna', src: `${COMM}/sanjna.jpg`, tone: 'purple', alt: 'Creator in a red saree' },
  { key: 'paoli', src: `${COMM}/paoli.jpg`, tone: 'peach', alt: 'Creator in a festive saree' },
  { key: 'shenu', src: `${COMM}/shenu.jpg`, tone: 'teal', alt: 'Creator talking to camera' },
  { key: 'studio', src: `${COMM}/studio-creator.jpg`, tone: 'orange', alt: 'Creator filming in a studio' },
  { key: 'purple', src: `${COMM}/purple-creator.jpg`, tone: 'purple', alt: 'Creator smiling in a pink headband' },
];

// "Views Generated": the sum of the views listed on the published case studies
// (e.g. "1.4M+", "750K+"), rounded down to whole millions.
export const parseViews = (v = '') => {
  const m = String(v).match(/([\d.]+)\s*([KMB])?/i);
  if (!m) return 0;
  return parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[(m[2] || '').toUpperCase()] || 1);
};
const caseStudyViews = caseStudyData.caseStudyList.reduce((sum, c) => sum + parseViews(c.views), 0);
// Side panels for "Views Generated", from the same case-study figures as the total.
export const fmtViews = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M+` : `${Math.round(n / 1e3)}K+`);
// Newer case studies use a headline as their title; give those a short brand name, either
// with a `brand` field on the caseStudyList entry (preferred) or a line here.
const BRAND_NAMES = {
  "Beauty in Every Language: Purplle's Regional Reach": 'Purplle',
  'Purple Protection: Sunscreen, Reinvented by Purplle': 'Purplle',
  'Flex in Style: MuscleMind x Myntra Launch Buzz': 'MuscleMind x Myntra',
  'CODE Acqua: The Luxe Fragrance Twist': 'CODE Acqua',
  'Consistent Care with Mamaearth: A Creator-Led Skincare & Haircare Drive': 'Mamaearth',
};
export const brandName = (t = '') =>
  BRAND_NAMES[t] || (t === t.toLowerCase() ? t.replace(/\b\w/g, (c) => c.toUpperCase()) : t);
const viewedCampaigns = caseStudyData.caseStudyList
  .map((c) => ({ brand: c.brand || brandName(c.title), category: c.category, views: parseViews(c.views) }))
  .filter((c) => c.views > 0);
// One row per brand (its biggest campaign), so a brand with several case studies doesn't repeat.
const mostViewed = [...viewedCampaigns]
  .sort((a, b) => b.views - a.views)
  .filter((c, i, all) => all.findIndex((o) => o.brand === c.brand) === i)
  .slice(0, 4);
const categoryTotals = Object.entries(
  viewedCampaigns.reduce((acc, c) => {
    if (c.category) acc[c.category] = (acc[c.category] || 0) + c.views;
    return acc;
  }, {})
).sort((a, b) => b[1] - a[1]);

export const reach = {
  stat: { value: Math.floor(caseStudyViews / 1e6), prefix: '', suffix: 'M+' },
  top: {
    title: 'Top campaigns',
    items: mostViewed.map((c, i) => ({
      key: `${c.brand}-${i}`,
      label: c.brand,
      sub: c.category,
      value: fmtViews(c.views),
      share: c.views / mostViewed[0].views, // bar length, relative to the biggest
    })),
    link: { label: 'All case studies', to: '/case_studies' },
  },
  categories: {
    title: 'Views by category',
    items: categoryTotals.slice(0, 5).map(([name, views]) => ({
      key: name,
      label: name,
      value: `${Math.round((views / caseStudyViews) * 100)}%`,
      share: views / categoryTotals[0][1],
    })),
    note: `${viewedCampaigns.length} published campaigns`,
  },
  label: 'Views Generated',
  blurb: 'Across the campaigns in our published case studies.',
  // Creators from real 2026 campaigns (case studies), so no faces repeat from the community marquee
  // or the campaign cards above.
  hero: { src: `${CS}/2026/mamaearth-sale-q2/mamaearth-sale-q2-2.jpg`, alt: 'Creator filming a Mamaearth campaign reel' },
  // x/y are the satellite centres as a % of the stage.
  satellites: [
    { key: 'top', kind: 'face', src: `${CS}/2026/boho-whisky/boho-whisky-2.jpg`, x: '50%', y: '9%' },
    { key: 'left', kind: 'face', src: `${CS}/2026/brinton-everyday/brinton-everyday-2.jpg`, x: '17%', y: '58%' },
    { key: 'right', kind: 'face', src: `${CS}/2026/lenskart-air/lenskart-air-1.jpg`, x: '83%', y: '52%' },
    { key: 'bottom', kind: 'face', src: `${CS}/2026/buzzballz-rasmalai/buzzballz-rasmalai-1.jpg`, x: '50%', y: '93%' },
    { key: 'ig', kind: 'icon', icon: 'bi-instagram', label: 'Instagram', x: '30%', y: '12%' },
    { key: 'yt', kind: 'icon', icon: 'bi-youtube', label: 'YouTube', x: '30%', y: '89%' },
    { key: 'fb', kind: 'icon', icon: 'bi-facebook', label: 'Facebook', x: '78%', y: '33%' },
    { key: 'reels', kind: 'chip', label: 'Reels', x: '72%', y: '13%' },
    { key: 'stories', kind: 'chip', label: 'Stories', x: '14%', y: '35%' },
    { key: 'shorts', kind: 'chip', label: 'Shorts', x: '85%', y: '75%' },
  ],
};

// Typographic statement: lines are [text, weight] like every SplitTitle on the page.
// Live homepage promo banner.
export const statement = {
  lines: [['Guaranteed'], ['Reach, Unmatched', 'bold'], ['Value!']],
  cta: { label: 'Explore our plans now', href: '/pricing?user_type=brand' }, // brand view only
  proof: {
    // Avatars of creators whose testimonials are already on the site.
    avatars: TestimonialData.slice(0, 3).map((t) => t.logoImg),
    title: 'Get your campaigns delivered',
    text: '@ 20 paisa cost per view',
  },
};

// "Top Campaigns Of The Month". Title, views and link come from the live case-study
// data; only the cover image is chosen here (some entries' first image is a logo).
const pickCampaign = (id, image) => {
  const cs = caseStudyData.caseStudyList.find((c) => c.id === id);
  return cs && { id, title: cs.title, views: cs.views, image, href: `/case_studies/case_study_detail/${id}` };
};
export const topCampaigns = {
  title: [['Clan'], ['Campaigns', 'bold']],
  text: '',
  items: [
    // 2026 campaigns, one per brand, with photos large enough to stay sharp on these cards.
    pickCampaign(101, `${CS}/2026/mamaearth-sale-q1/mamaearth-sale-q1-2.jpg`),
    pickCampaign(85, `${CS}/2026/diataal-everyday/diataal-everyday-1.jpg`),
    pickCampaign(84, `${CS}/2026/chocovits-veg/chocovits-veg-2.jpg`),
    pickCampaign(99, `${CS}/2026/crompton-pumps/crompton-pumps-1.jpg`),
  ].filter(Boolean),
};

// Hero orbit: brand logos circling the ClanConnect logo. Hovering (or tapping) a logo swaps
// the centre for a still from that brand's case study. Logo, views and link come from the
// live case-study data; the photo is chosen here and differs from the other home sections.
// `logoFrom`: take the logo from another case study of the same brand (the logos in the rail
// are sized to match each other, so a newer campaign keeps the brand's existing hero logo).
const orbitCampaign = (id, image, { label, logoFrom } = {}) => {
  const cs = pickCampaign(id, image);
  const find = (n) => caseStudyData.caseStudyList.find((c) => c.id === n);
  const raw = find(id);
  const logo = find(logoFrom ?? id);
  return cs && logo?.logoImg && {
    ...cs,
    brand: label || raw.brand || brandName(cs.title),
    category: raw.category,
    engagement: raw.engagementRate,
    creators: raw.influencersCount,
    logo: logo.logoImg,
    logoSrcSet: [logo.logoImg2x && `${logo.logoImg2x} 2x`, logo.logoImg3x && `${logo.logoImg3x} 3x`].filter(Boolean).join(', ') || undefined,
  };
};
export const heroOrbit = {
  logo: '/assets/images/clan-logo-lg.png',
  items: [
    orbitCampaign(64, `${CS}/2024/paytm-techplusgadgets.jpg`),
    // A mix: well-known older campaigns plus the biggest 2026 ones.
    orbitCampaign(82, `${CS}/2026/lenskart-hustlr-z/lenskart-hustlr-z-2.jpg`, { logoFrom: 72 }), // Lenskart Hustlr Z
    orbitCampaign(62, `${CS}/2024/crompton-nabeel.png`),
    orbitCampaign(101, `${CS}/2026/mamaearth-sale-q1/mamaearth-sale-q1-1.jpg`, { logoFrom: 63 }), // Mamaearth Sale
    orbitCampaign(50, `${CS}/2023/case-study-detail/mg/mg-astor1.jpg`, { label: 'MG Astor' }),
    orbitCampaign(59, `${CS}/2024/oriflame-pragya.jpg`),
    orbitCampaign(55, `${CS}/2025/code/code-hitesh.jpg`),
    orbitCampaign(90, `${CS}/2026/godrej-locks-festive/godrej-locks-festive-2.jpg`), // Godrej Locks
  ].filter(Boolean),
};

// Platform panels, one track per audience. Step copy and device mockups are the
// existing home-page ones (TabData), so nothing here is new marketing copy.
const PLAT = '/assets/images';
const creatorIcons = ['bi-person-badge', 'bi-megaphone', 'bi-bar-chart-line', 'bi-wallet2'];
export const platform = {
  tracks: [
    {
      key: 'brands',
      label: 'Brands',
      device: 'laptop',
      title: [['Brands', 'bold']],
      soloTitle: [['How It Works'], ['For Brands', 'bold']], // when the page shows brands only
      text: 'The only platform in the world to provide maximum engagement options, with the influencers, totally free of cost.',
      ctas: [{ label: 'Sign Up', to: APP_URL }],
    steps: [
      {
        key: 'discover',
        title: 'Discover',
        icon: 'bi-search',
        text: 'The unique influencer discovery tool gives you access to leading influencers. With a click, you can find and engage with the key people who influence your customers.',
        image: `${PLAT}/brand-get-discover.png`,
        imageAlt: 'Influencer discovery table filtered by follower tier, with followers, engagement rate, category and location',
      },
      {
        key: 'engage',
        title: 'Engage',
        icon: 'bi-person-check',
        text: 'Shortlist the influencers on the basis of their powerful insights and send them a campaign brief directly.',
        image: `${PLAT}/brand-engage.png`,
        imageAlt: 'Influencer profile with reach, views, engagement and audience demographics',
      },
      {
        key: 'execute',
        title: 'Execute',
        icon: 'bi-lightning-charge',
        text: 'A dedicated workflow to activate your chosen influencers. Chat, negotiate on the costs and approve their content.',
        image: `${PLAT}/brand-execute.png`,
        imageAlt: 'Campaign proposals list with deliverables, costs and negotiation status',
      },
      {
        key: 'analyse',
        title: 'Analyse',
        icon: 'bi-graph-up-arrow',
        text: 'Track the realtime performance of your campaign and generate reports to share within the team.',
        image: `${PLAT}/brand-analyse.png`,
        imageAlt: 'Campaign report with views, likes, comments, engagement rate and a views-over-time chart',
      },
    ],
    },
    {
      key: 'creators',
      label: 'Influencers',
      device: 'phone',
      title: [['Influencers', 'bold']],
      soloTitle: [['How It Works'], ['For Creators', 'bold']], // when the page shows creators only
      text: 'Only influencer marketing platform that lets you directly collaborate and communicate with your favourite brands at ease.',
      ctas: [
        { label: 'App Store', to: STORE_LINKS.ios },
        { label: 'Google Play', to: STORE_LINKS.android },
      ],
      steps: TabData[0].influencers.map((s, i) => ({
        key: `creator-${s.id}`,
        title: s.title,
        icon: creatorIcons[i] || 'bi-stars',
        text: s.list.map((l) => l.trim().replace(/\.?$/, '.')).join(' '),
        image: s.img,
        imageAlt: `${s.title} screen in the ClanConnect creator app`,
      })),
    },
  ],
};

// Creator spotlight. Creators are the ones with testimonials on the site (name,
// handle and platform are real). Their photos are 159px, so swap in larger
// portraits for the big circle when available.
// The stat is the number of published case studies (rounded down to a tidy "N+").
const caseStudyCount = caseStudyData.caseStudyList.length;
const byName = (name) => TestimonialData.find((t) => t.name === name);
const spotlightCreator = (name, platform) => {
  const t = byName(name);
  return t && {
    key: t.instaName,
    name: t.name,
    handle: t.instaName,
    avatar: t.logoImg,
    url: t.instaId,
    platform,
  };
};
export const spotlight = {
  stat: { value: Math.floor(caseStudyCount / 5) * 5, prefix: '', suffix: '+' },
  statLabel: 'Published Case Studies',
  blurb: 'Creator campaigns delivered and documented for brands across categories.',
  reachLabel: 'Multi-Platform Reach',
  platforms: [
    { icon: 'bi-instagram', label: 'Instagram' },
    { icon: 'bi-youtube', label: 'YouTube' },
    { icon: 'bi-facebook', label: 'Facebook' },
  ],
  reactions: ['Cool!', 'Love this', 'So real'],
  creators: [
    spotlightCreator('Anita Pratap Singh', 'instagram'),
    spotlightCreator('Ridhiema Tiwari', 'instagram'),
    spotlightCreator('Fragrance jam', 'youtube'),
  ].filter(Boolean),
};

// Zap, the creator toolkit. Names and copy follow the Zap hub and "What is Zap?" modal in
// clanconnect_2.0 (src/pages/influencer/zap/ZapHub.tsx, WhatIsZapModal.tsx): keep them in step.
// Affiliate Deals ("Zap Affiliations") is left out while it is admin-only in production
// (2.0's modules/influencer/affiliateAccess.tsx); add it back as a fourth tool once it's live.
const ZAP = `${IMG}/zap`;
export const zap = {
  bolt: `${ZAP}/zap-bolt.svg`,
  eyebrow: 'New · Zap',
  title: [['Meet Zap.'], ['Your creator toolkit', 'bold']],
  text: 'Zap turns the audience you already have into replies, clicks and sales, without answering every comment or building a website. Use one tool or all three.',
  // The arc of everything Zap connects, moving past the bolt (platforms in brand colours).
  orbitLabel: 'Zap connects Instagram, Facebook and YouTube with comments, DMs, links, your store, leads and analytics.',
  orbit: [
    { icon: 'bi-instagram', tone: 'ig' },
    { icon: 'bi-chat-heart', tone: 'soft' },
    { icon: 'bi-send-fill', tone: 'ink' },
    { icon: 'bi-youtube', tone: 'yt' },
    { icon: 'bi-link-45deg', tone: 'soft' },
    { icon: 'bi-facebook', tone: 'fb' },
    { icon: 'bi-bag-heart-fill', tone: 'pink' },
    { icon: 'bi-graph-up-arrow', tone: 'soft' },
    { icon: 'bi-play-btn-fill', tone: 'ink' },
    { icon: 'bi-person-plus-fill', tone: 'blue' },
    { icon: 'bi-broadcast', tone: 'soft' },
    { icon: 'bi-envelope-paper-heart', tone: 'purple' },
  ],
  cta: { label: 'Try Zap', href: APP_URL },
  tools: [
    {
      key: 'automations',
      title: 'Zap Automations',
      tag: 'Instagram DM',
      icon: { bi: 'bi-lightning-charge-fill' },
      text: 'Auto-reply DMs when your followers comment with specific keywords on your posts.',
      points: ['Works on Posts, Reels, Stories and Lives', 'Send a message, a link or a product card', 'Runs 24/7, even while you sleep'],
    },
    {
      key: 'link-in-bio',
      title: 'Zap Link in Bio',
      tag: 'Bio Page',
      icon: { src: `${ZAP}/link-in-bio.svg` },
      text: 'Build a beautiful link page that showcases all your content and social profiles.',
      points: ['Links, videos, socials and your store in one page', 'Rearrange blocks whenever you like', 'See views and clicks in Bio analytics'],
    },
    {
      key: 'storefront',
      title: 'Zap Storefront',
      tag: 'Your Shop',
      icon: { src: `${ZAP}/storefront.svg` },
      text: 'Sell products directly from your profile with a personalized creator storefront.',
      points: ['Your own products, brand picks or affiliate links', 'Paste a link and product details fill in', 'Share one link in your bio, DMs or Zap replies'],
    },
  ],
};

// Pricing teaser. Deliberately no prices: brand prices come from the API at runtime,
// so the home page only states what the plans include and links to /pricing.
export const pricingTeaser = {
  title: [['Explore'], ['Our Plans', 'bold']],
  text: 'Both brands and creators start on a free Basic plan. Upgrade when you need more.',
  singleText: 'Start on a free Basic plan. Upgrade when you need more.',
  plans: [
    {
      key: 'brands',
      audience: 'For Brands',
      headline: 'Free Basic plan',
      // Mirrors BASIC_FEATURES / PAID_FEATURES in components/pages/Pricing/BrandPlanCards.jsx.
      points: ['Search creators and view profile reports', 'Run your first paid campaign brief', 'Paid plans: unlimited campaigns and a dedicated Clan manager'],
      cta: { label: 'See brand plans', to: '/pricing?user_type=brand' },
    },
    {
      key: 'creators',
      audience: 'For Creators',
      headline: 'Free Basic plan',
      // Mirrors SubscriptionPlanData.influencer entitlements.
      points: ['Get discovered and apply to campaigns', 'Starter DM and comment automation', 'Paid plans: unlimited automation, storefront and link-in-bio'],
      cta: { label: 'See creator plans', to: '/pricing?user_type=influencer' },
    },
  ],
};

// FAQ heading and side copy.
export const faqIntro = {
  title: [['Why'], ['ClanConnect', 'bold']],
  text: 'Quick answers for brands and creators. More on the full FAQ page.',
  link: { label: 'All FAQs', to: '/faqs' },
};

// Real questions first. Answers restate the /faqs page (data/data.jsx faqData), the
// pricing teaser above and the Zap copy, so keep them in step if those change.
const questions = [
  {
    id: 'free',
    tag: 'Pricing',
    q: 'Is ClanConnect free to use?',
    a: [
      'Yes. Brands and creators both start on a free Basic plan. Brands can search creators, view profile reports and run their first paid campaign brief; creators can get discovered and apply to campaigns.',
      'Paid plans add unlimited campaigns and a dedicated Clan manager for brands, and unlimited automation, storefront and link in bio for creators.',
    ],
  },
  {
    id: 'platforms',
    tag: 'Brands',
    q: 'Which social platforms can I find creators on?',
    a: ['You can search and work with creators on Instagram and YouTube.'],
  },
  {
    id: 'managed',
    tag: 'Brands',
    q: 'Can ClanConnect run the whole campaign for me?',
    a: [
      'Yes. Plan and run campaigns yourself on the platform, or let our team handle the campaign end to end. Our business team can also connect you with creators who are not on ClanConnect yet.',
    ],
  },
  {
    id: 'payments',
    tag: 'Brands',
    q: 'How do campaign payments work?',
    a: [
      'Payments are prepaid. Once you accept a creator’s proposal on their terms, you pay through the platform, which keeps the campaign secure for both sides.',
    ],
  },
  {
    id: 'invoice',
    tag: 'Creators',
    q: 'When can I share my invoice and get paid?',
    a: [
      'If you asked for an advance, share the invoice as soon as your proposal is accepted. Otherwise, share it once your post goes live. Create it from the Invoice section of the campaign page.',
    ],
  },
  {
    id: 'data',
    tag: 'Creators',
    q: 'Why connect my Instagram or YouTube, and is my data safe?',
    a: [
      'Brands look at your profile insights to decide whether you fit their campaign, so connecting your channel is what builds your ClanConnect profile.',
      'Your data is fetched directly from Instagram and YouTube and is not misused.',
    ],
  },
  {
    id: 'agencies',
    tag: 'Creators',
    q: 'Can I still work with other agencies?',
    a: ['Yes. You are free to work with or sign up to other agencies while you are on ClanConnect.'],
  },
  {
    id: 'zap',
    tag: 'Zap',
    q: 'What is Zap?',
    a: [
      'Zap is the creator toolkit inside ClanConnect. Zap Automations auto-replies to DMs when followers comment with your keywords, Zap Link in Bio gives you one page for all your links and content, and Zap Storefront lets you sell products from your profile.',
    ],
  },
];

// "Why ClanConnect" accordion, word for word from the live homepage
// (components/pages/Home/whyClanConnect.jsx). Answers are paragraphs, optionally a list.
// Kept after the real questions for its SEO copy.
const about = [
  {
    id: 'why-1',
    q: 'For All Your Influencer Marketing Needs | Build Your Network, Build Your Clan',
    a: [
      "In this era of fast marketing & split-second attention spans, it's absolutely necessary to build a relationship with your end-users. With the advent of rejection of mainstream marketing tactics, social media becomes the new television, newspaper & radio, and the sure-fire way for brands to establish contact & build connections with their users. But how does one do that? How does one identify the right brand to collaborate with or the right influencer with the right influence? How does a brand reach the influencer & vice-versa? The answer is simple, ClanConnect, an AI-driven influencer marketing campaign manager.",
    ],
  },
  {
    id: 'why-2',
    q: 'Your One-stop Influencer Marketing Platform',
    a: [
      "ClanConnect, in a nutshell, facilitates collaboration between content creators and marketers to optimise the value of their branded content. ClanConnect's proprietary AI-enabled tool analyses an influencer's digital footprint, audience reach, engagement, follower quality, audience demographics & more to offer the right recommendations to brands.",
      'Find, within seconds, the right group of influencers who can check every box in your marketing objectives list & deliver the desired impact.',
    ],
  },
  {
    id: 'why-3',
    q: 'What was the need for developing this influencer marketing company/agency?',
    a: [
      'After extensive research about the influencer marketing space, it was found that it has incredible potential but is largely unorganized. We take out the guesswork from the whole influencer marketing activities. Social media is overflowing with options & choosing the right influencer is crucial. Hence, ClanConnect became the flagbearer of innovation in this sector to bridge the gap between brands & content creators.',
    ],
  },
  {
    id: 'why-4',
    q: 'Unlock Your Real Potential with ClanConnect',
    a: [
      'With ClanConnect both brands & influencers can gain multiple benefits. While ClanConnect helps brands discover the right influencers, it also helps influencers & content creators identify & connect with the right brands to collaborate with. Apart from this, with ClanConnect you can benefit in the following ways:',
    ],
    list: [
      'Benefit from the power of 30+ insightful metrics, free campaign briefs & more',
      'Get insights on audience demographics, engagement analysis',
      'Discover the optimum timings & the right mix of content to post',
      'Directly collaborate with brands & influencers',
      'Gain knowledge about your own audience',
      'Learn from other brands & influencers',
    ],
  },
];

export const faqs = [...questions, ...about.map((f) => ({ ...f, tag: 'About' }))];

// "Get the app" section: one app for both audiences. Creator features are the app's
// own (TabData influencers); brand features follow the brand workflow (TabData brands).
// Posters: web copies of public/assets/images/app-store-images (originals ~1.3MB each).
const APP = '/assets/images/home/app';
const creatorIconsApp = ['bi-bell', 'bi-chat-dots', 'bi-receipt'];
const brandFeatureLabels = {
  Discover: ['Discover creators', 'bi-search'],
  Engage: ['Shortlist and brief', 'bi-person-check'],
  Execute: ['Approve content', 'bi-check2-square'],
  Analyse: ['Track campaign results', 'bi-graph-up-arrow'],
};
export const appDownload = {
  eyebrow: 'The ClanConnect App',
  title: [['Collaboration at'], ['your fingertips', 'bold']],
  text: 'From campaign alerts to payments, manage it all instantly with the ClanConnect for Creators App.',
  audiences: [
    {
      key: 'creators',
      label: 'For Creators',
      // Live homepage app highlights: Instant Notifications, Direct Chat, Smart Invoicing.
      features: appPoints.map((p, i) => ({ title: p.bannerCaptionCenterTitle, icon: creatorIconsApp[i] || 'bi-stars' })),
      // App Store posters (left, centre, right).
      posters: [
        { key: 'discover', src: `${APP}/creator-discover.webp`, alt: 'Discover. Collaborate. Earn. Branded partnerships in the creator app' },
        { key: 'browse', src: `${APP}/creator-browse.webp`, alt: 'Browse. Apply. Collaborate. Campaigns that match your content' },
        { key: 'zap', src: `${APP}/creator-zap.webp`, alt: 'Automate. Engage. Grow. Zap automations, storefront and link in bio' },
      ],
    },
    {
      key: 'brands',
      label: 'For Brands',
      features: TabData[0].brands.map((s) => {
        const [title, icon] = brandFeatureLabels[s.title] || [s.title, 'bi-stars'];
        return { title, icon };
      }),
      posters: [
        { key: 'explore', src: `${APP}/brand-explore.webp`, alt: 'Explore. Shortlist. Connect. Creator profile insights in the brand app' },
        { key: 'search', src: `${APP}/brand-search.webp`, alt: 'Search. Discover. Connect. Find creators by platform, category and location' },
        { key: 'campaigns', src: `${APP}/brand-campaigns.webp`, alt: 'Create. Manage. Track. Campaign briefs, responses and tracking' },
      ],
    },
  ],
};
