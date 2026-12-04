import NewsV2 from '@/components/pages/NewsV2';
import { outfit } from '../fonts';

const DESCRIPTION =
  'Clan Connect - Connecting Brands. Empowering Creators. Collaborate with 100K+ social media influencers.';

export const metadata = {
  title: 'ClanConnect - News',
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://www.clanconnect.ai/news',
  },
  openGraph: {
    title: 'ClanConnect - News',
    description: DESCRIPTION,
    url: 'https://www.clanconnect.ai/news',
    type: 'website',
    images: [
      {
        url: 'https://clanconnect.s3.ap-south-1.amazonaws.com/static_images/web-clanconnect/in-news.jpg',
        width: 1200,
        height: 627,
      },
    ],
  },
};

export default function NewsPage() {
  return <NewsV2 className={outfit.className} />;
}
