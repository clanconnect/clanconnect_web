import FaqV2 from '@/components/pages/FaqV2';
import { outfit } from '../fonts';

const DESCRIPTION =
  'Clan Connect - Connecting Brands. Empowering Creators. Collaborate with 100K+ social media influencers.';

export const metadata = {
  title: 'ClanConnect - Faqs',
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://www.clanconnect.ai/faqs',
  },
  openGraph: {
    title: 'ClanConnect - Faqs',
    description: DESCRIPTION,
    url: 'https://www.clanconnect.ai/faqs',
    type: 'website',
    images: [
      {
        url: 'https://clanconnect.s3.ap-south-1.amazonaws.com/static_images/web-clanconnect/faqs.png',
        width: 1200,
        height: 627,
      },
    ],
  },
};

export default function FaqsPage() {
  return <FaqV2 className={outfit.className} />;
}
