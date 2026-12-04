import PricingV2 from '@/components/pages/PricingV2';
import { outfit } from '../fonts';

const DESCRIPTION =
  'Clan Connect - Connecting Brands. Empowering Creators. Collaborate with 100K+ social media influencers.';

export const metadata = {
  title: 'ClanConnect - Pricing',
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://www.clanconnect.ai/pricing',
  },
  openGraph: {
    title: 'ClanConnect - Pricing',
    description: DESCRIPTION,
    url: 'https://www.clanconnect.ai/pricing',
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

export default function PricingPage() {
  return <PricingV2 className={outfit.className} />;
}
