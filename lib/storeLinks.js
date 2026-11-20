// The ClanConnect app (creators and brands), in one place (home page + site footer).
export const STORE_LINKS = {
  ios: 'https://apps.apple.com/app/id6742653562',
  android: 'https://play.google.com/store/apps/details?id=ai.clanconnect.app',
};

export const STORE_BADGES = [
  { key: 'ios', href: STORE_LINKS.ios, src: '/assets/images/influencers-page/app-store.png', alt: 'Download on the App Store' },
  { key: 'android', href: STORE_LINKS.android, src: '/assets/images/influencers-page/play-store.png', alt: 'Get it on Google Play' },
];

/** 'ios' | 'android' | null, from the browser's user agent (client only). */
export const detectStore = () => {
  if (typeof navigator === 'undefined') return null;
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return null;
};
