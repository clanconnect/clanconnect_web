'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from '@/lib/router';
import { heroOrbit } from '../content';
import { EASE } from '../motion';
import { HUB_ITEMS, useCampaignHub, BrandLogo } from '../heroHub';

const LOGO = 'logo';
const KEEP = 3; // cards on the pile

// Each card keeps its own tilt while it's under the top one.
const tiltFor = (k) => (k === LOGO ? -7 : [6, -5, 8, -8, 5, -6, 7, -4][k % 8]);

/**
 * G, Photo stack: campaign stills land as tilted prints on a small pile in the middle,
 * on top of the ClanConnect card; the last few stay peeking out underneath.
 * Logos orbit around the pile as in A.
 */
const PhotoStack = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const [stack, setStack] = useState([LOGO]);

  useEffect(() => {
    const k = active ?? LOGO;
    setStack((s) => (s[s.length - 1] === k ? s : [...s.filter((x) => x !== k), k].slice(-KEEP)));
  }, [active]);

  return (
    <div className={`hv2-hub hv2-hub--stack${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-hero__blob" aria-hidden="true" />
      <div className="hv2-hub__ring" aria-hidden="true" />

      <div className="hv2-stack" aria-live="polite">
        <AnimatePresence initial={false}>
          {stack.map((k, i) => {
            const depth = stack.length - 1 - i; // 0 = top
            const it = k === LOGO ? null : HUB_ITEMS[k];
            return (
              <motion.figure
                key={k}
                className="hv2-stack__card"
                style={{ zIndex: 10 - depth }}
                initial={{ opacity: 0, y: -40, rotate: 14, scale: 1.08 }}
                animate={{
                  opacity: 1,
                  x: depth ? Math.sign(tiltFor(k)) * 22 * depth : 0,
                  y: depth * 8,
                  rotate: depth ? tiltFor(k) * 1.3 : -2,
                  scale: 1 - depth * 0.05,
                }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, ease: EASE }}
                aria-hidden={depth > 0}
              >
                <div className="hv2-stack__media">
                  {it ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.image} alt={`Creator from the ${it.brand} campaign`} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="hv2-stack__logo" src={heroOrbit.logo} alt="ClanConnect" fetchPriority="high" />
                  )}
                </div>
                <figcaption>
                  {it ? (
                    <Link to={it.href} tabIndex={depth ? -1 : undefined}>
                      <strong>{it.brand}</strong>
                      <span>
                        {it.views} views <i className="bi bi-arrow-right" aria-hidden="true" />
                      </span>
                    </Link>
                  ) : (
                    <span className="hv2-stack__hint">Real campaigns, real creators</span>
                  )}
                </figcaption>
              </motion.figure>
            );
          })}
        </AnimatePresence>
      </div>

      <ul className="hv2-hub__orbit" aria-label="Brands we have run campaigns for">
        {HUB_ITEMS.map((it, i) => (
          <li key={it.id} style={{ '--hv2-angle': `${(360 / HUB_ITEMS.length) * i}deg` }}>
            <button className={`hv2-hub__brand${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <BrandLogo item={it} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PhotoStack;
