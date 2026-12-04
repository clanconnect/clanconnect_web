'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { HUB_ITEMS } from '../heroHub';
import { FEATURES, DmChat, AffiliateFeed, CampaignInvite, Storefront } from './creatorBits';
import { useStep } from './live';

const STEP_MS = 3400;
const DEPTH = 3;
const CHECK = { campaigns: 'Accepted', dm: 'Automated', affiliate: 'Earned', store: 'Sold' };

/**
 * Z, Swipe deck: a stack of cards, one per thing creators do on ClanConnect. The top card
 * plays its little story (brand invite accepted, auto DM reply, affiliate sale, store order),
 * gets a stamp and swipes away, hearts pop, and the next card rises to the top.
 */
const SwipeDeck = () => {
  const [ref, i] = useStep(FEATURES.length * HUB_ITEMS.length * 10, STEP_MS, 100);
  const top = Math.max(0, i);

  const body = (n) => {
    const f = FEATURES[n % FEATURES.length];
    const brand = HUB_ITEMS[Math.floor(n / FEATURES.length) % HUB_ITEMS.length];
    return {
      f,
      el: { campaigns: <CampaignInvite item={brand} />, dm: <DmChat />, affiliate: <AffiliateFeed />, store: <Storefront /> }[f.key],
    };
  };

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-deck" aria-hidden="true">
      <div className="hv2-tour__glow" />

      <div className="hv2-deck__stack">
        <AnimatePresence initial={false}>
          {Array.from({ length: DEPTH }, (_, d) => top + d)
            .reverse()
            .map((n) => {
              const d = n - top;
              const { f, el } = body(n);
              return (
                <motion.div
                  key={n}
                  className="hv2-deck__card"
                  style={{ '--c': f.color, zIndex: DEPTH - d }}
                  initial={{ opacity: 0, scale: 0.8, y: -40 }}
                  animate={{ opacity: 1, scale: 1 - d * 0.06, y: d * -22, rotate: d * -3 }}
                  exit={{ x: 340, rotate: 22, opacity: 0, transition: { duration: 0.5, ease: [0.6, 0, 0.8, 0.4] } }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="hv2-deck__head">
                    <i className={`bi ${f.icon}`} />
                    {f.label}
                  </div>
                  <div className="hv2-deck__body">{d === 0 ? <div key={n}>{el}</div> : el}</div>
                  {d === 0 && (
                    <span key={`s${n}`} className="hv2-deck__stamp">
                      <i className="bi bi-check-lg" /> {CHECK[f.key]}
                    </span>
                  )}
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>

      {i >= 0 && (
        <span key={i} className="hv2-deck__hearts">
          {Array.from({ length: 7 }, (_, k) => (
            <i key={k} className="bi bi-heart-fill" style={{ '--k': k }} />
          ))}
        </span>
      )}

      <div className="hv2-deck__dots">
        {FEATURES.map((f, k) => (
          <i key={f.key} className={k === top % FEATURES.length ? 'is-on' : undefined} style={{ '--c': f.color }} />
        ))}
      </div>
    </div>
  );
};

export default SwipeDeck;
