'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CtaActions } from '@/components/FloatingCta';
import { useCtaVariant } from '@/components/ctaVariant';

/**
 * Home page audience: "brands" (default) or "creators". The switch under the header
 * picks which sections the page shows. The choice is mirrored in the URL as ?for=creators,
 * so a creator link (email, ad, bio) opens straight on the creator view.
 */
export const AUDIENCES = [
  { key: 'brands', label: 'For Brands', icon: 'bi-briefcase' },
  { key: 'creators', label: 'For Creators', icon: 'bi-camera-reels' },
];
const PARAM = 'for';

const AudienceContext = createContext({ audience: 'brands', setAudience: () => {} });
export const useAudience = () => useContext(AudienceContext);

export const AudienceProvider = ({ children }) => {
  const [audience, set] = useState('brands');

  // Read ?for= after mount (the page is statically rendered, so it starts on brands).
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get(PARAM);
    if (v === 'creators') set('creators');
  }, []);

  const setAudience = useCallback((next) => {
    // The sections below change completely, so start the new audience from the top. An
    // instant jump: a smooth scroll gets cut short when the sections swap underneath it.
    if (window.scrollY > 200) window.scrollTo({ top: 0, behavior: 'instant' });
    set(next);
    const url = new URL(window.location.href);
    if (next === 'creators') url.searchParams.set(PARAM, 'creators');
    else url.searchParams.delete(PARAM);
    // replaceState: switching shouldn't fill the back button with history entries.
    window.history.replaceState(window.history.state, '', url);
  }, []);

  return <AudienceContext.Provider value={{ audience, setAudience }}>{children}</AudienceContext.Provider>;
};

/** The For Brands / For Creators switch: sticks under the header for the whole page. */
export const AudienceSwitch = () => {
  const { audience, setAudience } = useAudience();
  // Button style C: Pricing + Request a demo share this sticky row (right-hand side).
  const withActions = useCtaVariant().variant === 'c';
  // Once the page has scrolled, phones shrink the switch to a small pill (CSS: .is-stuck).
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 120);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className={`hv2-aud${withActions ? ' hv2-aud--actions' : ''}${stuck ? ' is-stuck' : ''}`}>
      <div className="hv2-switch hv2-aud__switch" role="radiogroup" aria-label="Show the home page for">
        {AUDIENCES.map((a) => {
          const on = a.key === audience;
          return (
            <button
              key={a.key}
              type="button"
              role="radio"
              aria-checked={on}
              className={on ? 'is-active' : undefined}
              onClick={() => setAudience(a.key)}
            >
              {on && (
                <motion.span layoutId="hv2-aud-switch" className="hv2-switch__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
              )}
              <span className="hv2-switch__label">
                <i className={`bi ${a.icon}`} aria-hidden="true" /> {a.label}
              </span>
            </button>
          );
        })}
      </div>
      {withActions && <CtaActions className="hv2-aud__actions" />}
    </div>
  );
};
