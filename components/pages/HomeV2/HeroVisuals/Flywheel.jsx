'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '../motion';
import { CREATORS, useStep } from './live';
import { FEATURES, Face } from './creatorBits';

const STEP_MS = 1700;
// Where each source sits (N, E, S, W), in % of the visual, and what it brings in.
const SPOTS = [
  { x: 50, y: 12, note: 'Brand deal accepted' },
  { x: 88, y: 50, note: 'Auto-reply sent' },
  { x: 50, y: 88, note: 'Sale via your link' },
  { x: 12, y: 50, note: 'New store order' },
];
const ORDER = ['campaigns', 'dm', 'affiliate', 'store'];

/**
 * V, Earnings flywheel: the creator's wallet in the middle, the four ways they earn on
 * ClanConnect around it (brand campaigns, DM automation, affiliate links, storefront).
 * One source at a time lights up and sends a coin along the spinning ring into the
 * wallet, whose ring fills a step each time, with a note saying what came in.
 */
const Flywheel = () => {
  const [ref, i] = useStep(ORDER.length * 1000, STEP_MS, 400);
  const k = i < 0 ? -1 : i % ORDER.length;
  const src = k < 0 ? null : SPOTS[k];
  const fill = i < 0 ? 0 : ((i % 8) + 1) / 8; // the wallet ring fills over two laps, then restarts

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-fw" aria-hidden="true">
      <div className="hv2-fw__glow" />
      <div className="hv2-fw__ring" />

      {ORDER.map((key, n) => {
        const ft = FEATURES.find((x) => x.key === key);
        const s = SPOTS[n];
        return (
          <div
            key={key}
            className={`hv2-fw__node${n === k ? ' is-on' : ''}`}
            style={{ left: `${s.x}%`, top: `${s.y}%`, '--c': ft.color, '--d': `${0.2 + n * 0.12}s` }}
          >
            <span className="hv2-fw__icon">
              <i className={`bi ${ft.icon}`} />
            </span>
            <span className={`hv2-fw__label hv2-fw__label--${n}`}>{ft.label}</span>
          </div>
        );
      })}

      {src && (
        <span
          key={i}
          className="hv2-fw__coin"
          style={{ '--x0': `${src.x}cqw`, '--y0': `${src.y}cqw` }}
        >
          <i className="bi bi-currency-rupee" />
        </span>
      )}

      <div className="hv2-fw__core">
        <svg viewBox="0 0 100 100" className="hv2-fw__meter">
          <circle cx="50" cy="50" r="46" />
          <motion.circle
            cx="50"
            cy="50"
            r="46"
            pathLength="1"
            initial={false}
            animate={{ pathLength: fill }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.7 }}
          />
        </svg>
        <span className="hv2-fw__wallet">
          <Face src={CREATORS[4]} px={120} />
          <strong>
            <i className="bi bi-wallet2" /> Your earnings
          </strong>
        </span>
        {src && <span key={`p${i}`} className="hv2-fw__plus">+</span>}
      </div>

      <div className="hv2-fw__note">
        <AnimatePresence mode="wait">
          {src && (
            <motion.div
              key={i}
              className="hv2-toast"
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: EASE, delay: 0.6 }}
            >
              <i className={`bi ${FEATURES.find((x) => x.key === ORDER[k]).icon}`} style={{ background: FEATURES.find((x) => x.key === ORDER[k]).color }} />
              {src.note}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Flywheel;
