import HomeV2 from '@/components/pages/HomeV2';
import { outfit } from './fonts';

const DESCRIPTION =
  'Clan Connect - Connecting Brands. Empowering Creators. Collaborate with 100K+ social media influencers.';

export const metadata = {
  title: 'Influencer Marketing Platform for company & agency | ClanConnect',
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://www.clanconnect.ai',
  },
  openGraph: {
    title: 'Influencer Marketing Platform for company & agency | ClanConnect',
    description: DESCRIPTION,
    url: 'https://www.clanconnect.ai',
    type: 'website',
    images: [
      {
        url: '/og/home.jpg',
        width: 1200,
        height: 630,
        alt: 'ClanConnect - Connecting Brands. Empowering Creators.',
      },
    ],
  },
};

export default function HomePage() {
  return <HomeV2 className={outfit.className} />;
}
