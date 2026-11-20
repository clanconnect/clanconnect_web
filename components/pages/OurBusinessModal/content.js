// Copy for the business models page. The model texts are the live site's, word for word;
// only the short `tagline`s on the switcher are new (one-line summaries of each model).

export const models = [
  { id: 1, slug: 'prepaid', name: 'Prepaid Packages', icon: 'bi-box-seam', tagline: 'Fixed price, committed views' },
  { id: 2, slug: 'foc', name: 'Self-served Free of Cost (FOC)', short: 'Free of Cost', icon: 'bi-gift', tagline: 'One free campaign a month' },
  { id: 3, slug: 'barter', name: 'Barter', icon: 'bi-arrow-left-right', tagline: '₹2,500 per campaign' },
  { id: 4, slug: 'premium', name: 'Premium', icon: 'bi-award', tagline: 'Unlimited campaigns' },
  { id: 5, slug: 'managed', name: 'Managed Services', icon: 'bi-people', tagline: 'Our team runs it for you' },
];

export const hero = {
  eyebrow: 'Business models',
  title: [['Our business'], ['models', 'bold']],
  text: 'We offer flexible business models for Brands and Agencies to suit your influencer marketing needs. Choose the one that fits your goals.',
};

export const prepaid = {
  heading: [['Prepaid'], ['packages', 'bold']],
  title: 'Choose the Perfect Package for Your Influencer Marketing Campaign',
  lines: ['Get the best engagement at the lowest CPV!', 'Select from our tailored plans based on your budget and influencer preferences.'],
};

// Self-served models (2-4): intro, a price/price-like badge, features, terms, optional link.
export const selfServed = {
  2: {
    heading: [['Free of Cost'], ['campaign', 'bold']],
    title: 'Free of Cost (FOC) Campaign',
    badge: { value: '₹0', label: 'one campaign / month' },
    intro:
      'The platform provides one free end-to-end campaign execution per month upon sign-up absolutely free. With the free campaign, you can post a brief, discover influencers, negotiate proposals, receive creative content and give feedback, pay directly to influencers and view campaign analytics without paying any commission to ClanConnect.',
    featuresTitle: 'Free of Cost (FOC) Campaign Features',
    features: [
      'One free campaign posting per month.',
      '5 searches using filters, names, or usernames.',
      '15 influencer profile views (Instagram and YouTube included).',
      'Create a list of 15 influencer profiles and send a campaign brief directly to these influencers.',
      'Negotiate, send feedback and pay directly to 15 influencers.',
    ],
    terms: [
      'FOC window of 30 days starts from the day you signup.',
      'The next free campaign is available only after completing the previous one.',
      ['Additional campaigns within the same month require a ', { to: '/pricing', text: 'premium subscription' }, '.'],
      'Access related to the free campaign will be blocked after the 30-day window.',
    ],
  },
  3: {
    heading: [['Barter'], ['campaign', 'bold']],
    title: 'Barter Campaign',
    badge: { value: '₹2,500', label: 'per campaign' },
    intro:
      'The platform provides Barter campaign execution at ₹2500 only. By enabling this, you can post one brief, discover influencers, receive content for approval/give feedback and view campaign analytics.',
    featuresTitle: 'Barter Campaign @ ₹2500 Features',
    features: [
      'One Barter campaign post.',
      '25 searches using filters, names, or usernames.',
      '50 influencer profile views (Instagram and YouTube included).',
      'Create a list of 50 influencer profiles and send a campaign brief directly to these influencers.',
      'View up to 50 influencer proposals, shortlist, get their addresses, send them products, receive and approve content.',
    ],
    terms: [
      [
        'Additional campaigns within the same month can be executed by publishing a new barter campaign @₹2500 or taking a ',
        { to: '/pricing', text: 'premium subscription' },
        '.',
      ],
    ],
  },
  4: {
    heading: [['Premium'], ['features', 'bold']],
    title: 'Premium Features',
    badge: { value: 'Unlimited', label: 'paid & barter campaigns' },
    intro:
      'The platform provides unlimited Paid and Barter campaign execution. By subscribing to our premium plan, you can post unlimited briefs, discover influencers, chat with them, negotiate proposals, receive content for approval/give feedback, pay directly to influencers and view campaign analytics.',
    featuresTitle: 'Benefits',
    features: [
      'Unlimited Paid campaign execution.',
      'Unlimited Barter campaign execution.',
      'Unlimited searches using filters, names, or usernames.',
      'Unlimited influencer profile views (Instagram and YouTube included).',
      'Create unlimited lists of up to 100 influencer profiles and send a campaign brief directly to these influencers.',
      'Negotiate, send feedback and pay directly to influencers under Paid campaigns.',
      'Shortlist influencers, get their addresses, send them products, receive and approve content for Barter campaigns',
    ],
    link: { to: '/pricing', text: 'View our pricing plans' },
  },
};

export const managed = {
  heading: [['Managed'], ['services', 'bold']],
  options: [
    {
      icon: 'bi-percent',
      title: 'Commission Model',
      text: 'A dedicated team of campaign planners and executioners operates on a fixed commission model, charging 10% of the brand’s campaign budget/layout. This model is ideal for substantial brands and large-scale agencies.',
    },
    {
      icon: 'bi-kanban',
      title: 'Project Model',
      text: 'A one-off campaign where the team defines the scope of work and executes it as a single project cost.',
    },
    {
      icon: 'bi-arrow-repeat',
      title: 'Retainer Model',
      text: 'Designed for brands seeking continuous engagement with influencers on a monthly or long-term basis. The team outlines the scope of work, allocates resources, and operates on a monthly retainer with fixed deliverables.',
    },
  ],
  note: 'Minimum billing to avail managed services is 1 Lac or above + taxes per month (applies to commission and project model).',
};
