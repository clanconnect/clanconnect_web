'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from '../motion';
import { HUB_ITEMS } from '../heroHub';
import { CREATORS, PLATFORM_ICON, useStep } from './live';
import { Face } from './creatorBits';

const STEP_MS = 2100;

/**
 * X, Link in bio: the creator's Zap Link in Bio page, with links to their storefront,
 * latest brand collab, affiliate deals and a "comment LINK" automation. A tap moves down
 * the buttons; each tap ripples and a note beside the phone says what it led to.
 */
const LinkInBio = () => {
  const [ref, i] = useStep(4 * HUB_ITEMS.length, STEP_MS, 600);
  const k = i < 0 ? -1 : i % 4;
  const brand = HUB_ITEMS[Math.floor(Math.max(0, i) / 4) % HUB_ITEMS.length];

  const LINKS = [
    { icon: 'bi-bag-heart-fill', text: 'Shop my picks', c: '#f5a623', note: 'New store order' },
    {
      logo: brand,
      text: `My ${brand.brand} collab`,
      c: '#8b5cf6',
      note: 'Brand saw your profile',
    },
    { icon: 'bi-link-45deg', text: 'My affiliate deals', c: '#ff4f6d', note: 'Sale via your link' },
    { icon: 'bi-lightning-charge-fill', text: 'Comment LINK for the guide', c: '#1592e0', note: 'Auto-reply sent' },
  ];
  const cur = k < 0 ? null : LINKS[k];

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-bio" aria-hidden="true">
      <div className="hv2-tour__glow" />

      <div className="hv2-tour__phone">
        <div className="hv2-bio__screen">
          <div className="hv2-bio__head">
            <Face src={CREATORS[1]} px={120} className="hv2-bio__face" />
            <strong>@your.handle</strong>
            <small>Fashion · Beauty · Lifestyle</small>
            <span className="hv2-bio__socials">
              {['instagram', 'youtube', 'facebook'].map((p) => (
                <i key={p} className={`bi ${PLATFORM_ICON[p]}`} />
              ))}
            </span>
          </div>
          <div className="hv2-bio__links">
            {LINKS.map((l, n) => (
              <span key={n} className={`hv2-bio__link${n === k ? ' is-tap' : ''}`} style={{ '--c': l.c, '--d': `${0.3 + n * 0.12}s` }}>
                <span className="hv2-bio__icon">
                  {l.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...optimizedImg(l.logo.logo, 60, { srcSet: l.logo.logoSrcSet })} alt="" />
                  ) : (
                    <i className={`bi ${l.icon}`} />
                  )}
                </span>
                {l.text}
                {n === k && <span key={i} className="hv2-bio__ripple" />}
              </span>
            ))}
          </div>
          <small className="hv2-bio__foot">
            <i className="bi bi-lightning-charge-fill" /> Zap Link in Bio
          </small>
        </div>
      </div>

      <div className={`hv2-bio__note hv2-bio__note--${k % 2 ? 'r' : 'l'}`} style={{ top: `${42 + Math.max(0, k) * 10}%` }}>
        <AnimatePresence mode="wait">
          {cur && (
            <motion.div
              key={i}
              className="hv2-toast"
              initial={{ opacity: 0, scale: 0.8, x: k % 2 ? -16 : 16 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.35 }}
            >
              <i className={`bi ${cur.icon || 'bi-eye-fill'}`} style={{ background: cur.c }} />
              {cur.note}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="hv2-bio__stats">
        <small>
          <i className="bi bi-bar-chart-fill" /> Bio analytics
        </small>
        <span>
          {[38, 52, 44, 66, 58, 80, 92].map((h, n) => (
            <b key={n} style={{ '--h': `${h}%`, '--n': n }} />
          ))}
        </span>
      </div>
    </div>
  );
};

export default LinkInBio;
