import PricingVariant from '@/components/pages/PricingV2/variants';
import { outfit } from '../../../fonts';

// Layout previews for the pricing page. Not for search engines.
const KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

export function generateStaticParams() {
  return KEYS.map((variant) => ({ variant }));
}

export const dynamicParams = false;

export const metadata = {
  title: 'ClanConnect - Pricing (preview)',
  robots: { index: false, follow: false },
};

export default async function PricingPreviewPage({ params }) {
  const { variant } = await params;
  return <PricingVariant variant={variant} className={outfit.className} />;
}
