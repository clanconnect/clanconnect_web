import HeroPreview from '@/components/pages/HomeV2/HeroVisuals';
import { outfit } from '../../fonts';

// Design previews for the home page hero. Not for search engines.
const KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];

export function generateStaticParams() {
  return KEYS.map((variant) => ({ variant }));
}

export const dynamicParams = false;

export const metadata = {
  title: 'ClanConnect - Home hero (preview)',
  robots: { index: false, follow: false },
};

export default async function HomePreviewPage({ params }) {
  const { variant } = await params;
  return <HeroPreview variant={variant} className={outfit.className} />;
}
