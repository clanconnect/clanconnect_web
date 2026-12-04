'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '../motion';
import { HUB_ITEMS } from '../heroHub';
import { FEATURES, DmChat, AffiliateFeed, CampaignInvite, Storefront } from './creatorBits';
import { useStep } from './live';

const STEP_MS = 3600;

/**
 * S, App tour: one phone that walks through the four things creators do on ClanConnect,
 * a screen each: a brand invite being accepted, a comment turned into an automatic DM, an
 * affiliate link bringing in clicks and sales, and a storefront filling up. Feature labels
 * either side of the phone light up in turn.
 */
const AppTour = () => {
  const [ref, i] = useStep(FEATURES.length * HUB_ITEMS.length, STEP_MS, 200);
  const step = Math.max(0, i);
  const f = step % FEATURES.length;
  const brand = HUB_ITEMS[Math.floor(step / FEATURES.length) % HUB_ITEMS.length];

  const screen = {
    campaigns: <CampaignInvite item={brand} />,
    dm: <DmChat />,
    affiliate: <AffiliateFeed />,
    store: <Storefront />,
  }[FEATURES[f].key];

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-tour" aria-hidden="true">
      <div className="hv2-tour__glow" />

      <div className="hv2-tour__phone">
        <div className="hv2-tour__screen">
          <div className="hv2-tour__bar">
            <i className="bi bi-lightning-charge-fill" /> ClanConnect
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              className="hv2-tour__page"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {screen}
            </motion.div>
          </AnimatePresence>
          <div className="hv2-tour__tabs">
            {FEATURES.map((ft, k) => (
              <i key={ft.key} className={`bi ${ft.icon}${k === f ? ' is-on' : ''}`} style={{ '--c': ft.color }} />
            ))}
          </div>
        </div>
      </div>

      {FEATURES.map((ft, k) => (
        <span
          key={ft.key}
          className={`hv2-tour__label hv2-tour__label--${k}${k === f ? ' is-on' : ''}`}
          style={{ '--c': ft.color }}
        >
          <i className={`bi ${ft.icon}`} />
          {ft.label}
        </span>
      ))}
    </div>
  );
};

export default AppTour;
