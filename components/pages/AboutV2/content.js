import FoundersData from '../About/FoundersData';
import TeamMembersData, { TECH_TEAM_COUNT } from '../About/TeamMembersData';
import { DEMO_URL } from '../HomeV2/content';

// About page copy. Everything here restates existing ClanConnect copy (the old About
// banner, the home page, the FAQ and the footer award), so no new claims are made.

const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export const founders = FoundersData.map((f) => ({
  key: f.id,
  name: titleCase(f.founderName),
  role: f.founderDesignation,
  bio: f.founderInfoPara1,
  src: f.founderImg,
}));

// TeamMembersData lists the tech team first (TECH_TEAM_COUNT people), then Business Drivers.
const team = TeamMembersData.map((m) => ({
  key: m.id,
  name: m.teamMemberName,
  role: m.teamMemberDesignation.replace(/\s*-\s*/g, ' · '),
  src: m.teamMemberImg,
}));
export const teamGroups = [
  { key: 'business', label: 'Business Drivers', members: team.slice(TECH_TEAM_COUNT) },
  { key: 'product', label: 'Product & Tech', members: team.slice(0, TECH_TEAM_COUNT) },
];

// Hero orbit: the whole Clan, founders on the inner ring.
const faces = team.map((m) => m.src);
export const orbit = {
  mark: '/assets/images/clanfav-logo.png',
  rings: [
    { key: 'inner', faces: founders.map((f) => f.src), duration: 38 },
    { key: 'middle', faces: faces.slice(0, 6), duration: 56, reverse: true },
    { key: 'outer', faces: faces.slice(6), duration: 80 },
  ],
};

export const hero = {
  eyebrow: 'About ClanConnect',
  title: [['Influencer marketing,'], ['made transparent.', 'bold']],
  lead: 'Influencer marketing that’s',
  words: ['transparent', 'data-driven', 'democratic'],
  text: 'ClanConnect is a platform that lets you plan and track all of your influencer marketing campaigns, with the tools and data you need to make informed decisions.',
  ctas: [
    { label: 'Meet the Clan', to: '#about-team', variant: 'dark' },
    { label: 'Request a demo', to: DEMO_URL, variant: 'outline', target: '_blank' },
  ],
};

// Old About banner, word for word. The last sentence is the highlighted one.
export const mission = {
  eyebrow: 'Our mission',
  text: 'We are disrupting the marketing agency model by facilitating data-driven influencer marketing, making it easy for anyone to run a successful influencer marketing campaign.',
  highlight: 'What separates us is our commitment to transparency in everything we do.',
};

export const values = {
  eyebrow: 'What we believe',
  title: [['Four ideas'], ['behind the Clan', 'bold']],
  items: [
    {
      key: 'transparency',
      icon: 'bi-eye',
      title: 'Transparency first',
      text: 'What separates us is our commitment to transparency in everything we do. No hidden charges, for brands or creators.',
    },
    {
      key: 'data',
      icon: 'bi-graph-up-arrow',
      title: 'Data over guesswork',
      text: '30+ insightful metrics on every creator, from audience demographics to engagement and follower quality, so the right match is a decision, not a guess.',
    },
    {
      key: 'democratic',
      icon: 'bi-people',
      title: 'Open to everyone',
      text: 'Anyone should be able to run a successful influencer campaign. Brands and creators both start on a free Basic plan.',
    },
    {
      key: 'both-sides',
      icon: 'bi-arrow-left-right',
      title: 'Both sides of the deal',
      text: 'We bring influencers and brands onto a common plane: brands find the right creators, and creators find the right brands to work with.',
    },
  ],
};

export const award = {
  logo: '/assets/images/f&Slogo.svg',
  by: 'Frost & Sullivan',
  title: 'Competitive Strategy Leadership Award 2023',
  text: 'Identified as best in class in the global creator economy industry.',
};
