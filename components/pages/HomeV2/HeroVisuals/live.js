'use client';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useSiteLoaded } from '@/components/SiteLoader';

// Shared pieces for the loader-style hero visuals (O-R), taken from the page loader
// (components/loader/Scenes.jsx): real creators, platform bubbles, workflow notes.

const AV = '/assets/images/testimonial-img';
// Real creators from the site's testimonials (same faces as the loader).
export const CREATORS = [
  `${AV}/anita-pratap-singh.png`,
  `${AV}/ridhiema-tiwari.png`,
  `${AV}/fragrance-jam.png`,
  `${AV}/komal-nirula.png`,
  `${AV}/pepe-ming.png`,
];

export const PLATFORMS = ['instagram', 'youtube', 'facebook', 'heart'];
export const PLATFORM_ICON = {
  instagram: 'bi-instagram',
  youtube: 'bi-youtube',
  facebook: 'bi-facebook',
  heart: 'bi-heart-fill',
  like: 'bi-hand-thumbs-up-fill',
};

// The platform's own workflow steps, no made-up numbers.
// Brands: the same notes as the page loader. Creators: the creator's side of a campaign.
export const NOTES = {
  brands: [
    { icon: 'bi-person-plus-fill', text: 'New collab request', color: '#8b5cf6', spot: 'tl' },
    { icon: 'bi-check-circle-fill', text: 'Content approved', color: '#22b573', spot: 'br' },
    { icon: 'bi-broadcast', text: 'Campaign is live', color: '#ff4f6d', spot: 'tl' },
    { icon: 'bi-wallet-fill', text: 'Payment received', color: '#f5a623', spot: 'br' },
  ],
  creators: [
    { icon: 'bi-envelope-heart-fill', text: 'Brand invite received', color: '#8b5cf6', spot: 'tl' },
    { icon: 'bi-file-earmark-text-fill', text: 'New brief ready', color: '#1592e0', spot: 'br' },
    { icon: 'bi-send-check-fill', text: 'Content approved', color: '#22b573', spot: 'tl' },
    { icon: 'bi-cash-coin', text: 'Payment credited', color: '#f5a623', spot: 'br' },
  ],
};

/**
 * Steps 0..len-1 every `ms`, only once the loader has opened and while the visual is on
 * screen. Returns [ref for the visual, current step]. Starts at -1 (nothing shown yet).
 */
export const useStep = (len, ms, firstDelay = 500) => {
  const ref = useRef(null);
  const inView = useInView(ref);
  const loaded = useSiteLoaded();
  const [i, setI] = useState(-1);

  useEffect(() => {
    if (!loaded || !inView) return undefined;
    const first = setTimeout(() => setI((n) => (n < 0 ? 0 : n)), firstDelay);
    const t = setInterval(() => setI((n) => (n + 1) % len), ms);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [loaded, inView, len, ms, firstDelay]);

  return [ref, i, setI];
};
