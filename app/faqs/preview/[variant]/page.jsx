import FaqVariant from '@/components/pages/FaqV2/variants';
import { outfit } from '../../../fonts';

// Design previews for the FAQ page. Not for search engines.
const KEYS = ['a', 'b', 'c'];

export function generateStaticParams() {
  return KEYS.map((variant) => ({ variant }));
}

export const dynamicParams = false;

export const metadata = {
  title: 'ClanConnect - Faqs (preview)',
  robots: { index: false, follow: false },
};

export default async function FaqPreviewPage({ params }) {
  const { variant } = await params;
  return <FaqVariant variant={variant} className={outfit.className} />;
}
