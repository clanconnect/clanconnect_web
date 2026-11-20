'use client';
import { useCallback, useEffect, useState } from 'react';

/**
 * Which style the always-on Pricing + Request a demo buttons use (components/FloatingCta).
 * Previewing: open any page with ?cta=a…o. The pick is kept in localStorage while you
 * browse, and a small switcher appears bottom-left until you exit the preview.
 * Chosen: H (Side tabs). The other styles are kept as a backup: to switch, preview with
 * ?cta=<letter>, then set CTA_DEFAULT to that letter.
 */
export const CTA_VARIANTS = {
  a: 'Edge tabs',
  b: 'Bottom dock',
  c: 'Bar under header',
  d: 'In the header',
  e: 'Corner stack',
  f: 'Top bar',
  g: 'Split corners',
  h: 'Side tabs',
  i: 'Promo card',
  j: 'Round buttons',
  k: 'Bottom bar',
  l: 'Hanging tab',
  m: 'Brand dock',
  n: 'Shrinks on scroll',
  o: 'Chat greeting',
};
export const CTA_DEFAULT = 'h';

const KEY = 'cc-cta-preview';
const EVENT = 'cc-cta-change';

const read = () => {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const useCtaVariant = () => {
  const [stored, setStored] = useState(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('cta');
    if (q && CTA_VARIANTS[q]) {
      try {
        window.localStorage.setItem(KEY, q);
      } catch {
        /* private mode: preview only lasts for this page */
      }
    }
    const sync = () => setStored(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const preview = Boolean(stored && CTA_VARIANTS[stored]);
  const variant = preview ? stored : CTA_DEFAULT;

  // For CSS that has to make room (e.g. lifting other bottom bars above the dock).
  useEffect(() => {
    document.documentElement.dataset.cta = variant;
  }, [variant]);

  const setVariant = useCallback((v) => {
    try {
      if (v) window.localStorage.setItem(KEY, v);
      else window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    if (!v) {
      const url = new URL(window.location.href);
      url.searchParams.delete('cta');
      window.history.replaceState(window.history.state, '', url);
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { variant, preview, setVariant };
};
