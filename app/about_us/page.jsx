import AboutV2 from '@/components/pages/AboutV2';
import { outfit } from '../fonts';

const DESCRIPTION =
  'ClanConnect - The Most Democratic Influencer Marketing Platform of the World. Collaborate with social media influencers.';

export const metadata = {
  title: 'Influencer Marketing Platform for company & agency | ClanConnect - About Us',
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://www.clanconnect.ai/about_us',
  },
  openGraph: {
    title: 'Influencer Marketing Platform for company & agency | ClanConnect - About Us',
    description: DESCRIPTION,
    url: 'https://www.clanconnect.ai/about_us',
    type: 'website',
    images: [
      {
        url: 'https://clanconnect.s3.ap-south-1.amazonaws.com/static_images/web-clanconnect/about.png',
        width: 1200,
        height: 627,
      },
    ],
  },
};

export default function AboutUsPage() {
  return <AboutV2 className={outfit.className} />;
}
