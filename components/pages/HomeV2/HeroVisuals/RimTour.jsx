'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

const STEP_MS = 3200;
const STEPS = HUB_ITEMS.length + 1; // step 0 is the ClanConnect logo

/**
 * C, Rim + auto-tour: a large disc with the brand's pink-to-blue rim, logos riding the rim.
 * Left alone (and on screen), it tours the campaigns on its own: logo, then each brand,
 * with an arc around the rim showing time to the next one. Hovering or tapping a logo
 * takes over and pauses everything; leaving resumes the tour. Reduced motion: no tour.
 */
const RimTour = () => {
  const { active, chipProps, rootProps, warm } = useCampaignHub();
  const root = useRef(null);
  const [step, setStep] = useState(0);
  const [inView, setInView] = useState(false);
  const [still, setStill] = useState(true);

  useEffect(() => {
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const touring = active == null && inView && !still;
  useEffect(() => {
    if (!touring) return undefined;
    if (step === 0) warm(); // fetch the stills while the logo is up
    const id = setTimeout(() => setStep((s) => (s + 1) % STEPS), STEP_MS);
    return () => clearTimeout(id);
  }, [touring, step, warm]);

  const shown = active ?? (still || step === 0 ? null : step - 1);
  const item = shown == null ? null : HUB_ITEMS[shown];

  return (
    <div ref={root} className={`hv2-hub hv2-hub--rim${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-rim__halo" aria-hidden="true" />

      <div className="hv2-hub__core" aria-live="polite">
        <CenterSwap item={item}>
          {(it) => (
            <Link to={it.href} className="hv2-rim__caption">
              <span className="hv2-rim__brand">
                <BrandLogo item={it} />
              </span>
              <span>
                <strong>{it.views}</strong> views
              </span>
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          )}
        </CenterSwap>
      </div>

      {touring && (
        <svg className="hv2-rim__progress" viewBox="0 0 100 100" aria-hidden="true">
          <motion.circle
            key={step}
            cx="50"
            cy="50"
            r="48.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
          />
        </svg>
      )}

      <ul className="hv2-hub__orbit" aria-label="Brands we have run campaigns for">
        {HUB_ITEMS.map((it, i) => (
          <li key={it.id} style={{ '--hv2-angle': `${(360 / HUB_ITEMS.length) * i}deg` }}>
            <button className={`hv2-hub__brand${shown === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <BrandLogo item={it} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RimTour;
