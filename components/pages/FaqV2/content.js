import { faqData } from '@/data/data';

// Everything comes from faqData (data/data.jsx), the same three groups the old page showed
// (its youtubeData set was never displayed there, so it is left out here too; most of
// instagramData is commented out in data.jsx, so Campaigns has a single question, as live).
// Answers are stored in several shapes; `blocksOf` flattens each into paragraphs, lists,
// sub-headed paragraphs and the inline "verified" icon, in the order the old page used.

const src = faqData?.[0] || {};

const blocksOf = (f) => {
  const b = [];
  if (f.faqDescriptionWithInlineImageDesc) {
    b.push({ type: 'inline', before: f.faqDescriptionWithInlineImageDesc, img: f.faqDescriptionWithInlineImageImg, after: f.faqDescriptionWithInlineImageDesc1 });
  }
  if (f.faqSubtitleDescriptionList?.length) b.push({ type: 'list', items: f.faqSubtitleDescriptionList.map((x) => x.listDesc) });
  if (f.faqDescription) b.push({ type: 'p', text: f.faqDescription });
  if (f.faqInnerDescription?.faqInnerDescriptionList?.length) {
    b.push({ type: 'list', items: f.faqInnerDescription.faqInnerDescriptionList.map((x) => x.listDesc) });
  }
  if (f.faqSubtitleDescription) b.push({ type: 'p', text: f.faqSubtitleDescription });
  (f.faqSubDescription || []).forEach((x) => b.push({ type: 'sub', title: x.faqSubtitle, text: x.faqSubtitleDescription }));
  if (f.faqInnerDescription?.desc) b.push({ type: 'p', text: f.faqInnerDescription.desc });
  if (f.img) b.push({ type: 'img', src: f.img });
  return b.filter((x) => x.type === 'img' || x.type === 'list' || x.type === 'inline' || (x.text && String(x.text).trim()));
};

const textOf = (blocks) =>
  blocks
    .map((x) => [x.text, x.title, x.before, x.after, ...(x.items || [])].filter(Boolean).join(' '))
    .join(' ');

const shape = (group, list = []) =>
  list.map((f) => {
    const blocks = blocksOf(f);
    return { id: `${group}-${f.id}`, group, q: String(f.faqTitle || '').trim(), blocks, text: textOf(blocks).toLowerCase() };
  });

export const groups = [
  {
    key: 'influencers',
    label: 'Influencers',
    title: [['For'], ['influencers', 'bold']],
    items: shape('influencers', src.influencerData),
    note: 'ClanConnect is an influencer marketplace where we bring influencers and brands on a common plane in the most transparent manner. The selection of influencers for campaigns is the sole prerogative of the brand and ClanConnect has no role in this. Also, it is advisable to have a minimum of 1000 followers/subscribers to apply for a campaign.',
  },
  { key: 'brands', label: 'Brands', title: [['For'], ['brands', 'bold']], items: shape('brands', src.brandsData) },
  { key: 'campaigns', label: 'Campaigns', title: [['About'], ['campaigns', 'bold']], items: shape('campaigns', src.instagramData) },
];

export const all = groups.flatMap((g) => g.items.map((it) => ({ ...it, groupLabel: g.label })));

export const hero = {
  eyebrow: 'FAQs',
  title: [['Frequently asked'], ['questions', 'bold']],
  text: 'Answers for brands and influencers on using ClanConnect and running campaigns.',
};
