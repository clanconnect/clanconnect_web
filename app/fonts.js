import { Outfit } from 'next/font/google';

// Shared so the home page and the site loader use one font instance.
export const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-outfit',
});
