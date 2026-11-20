'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SplitTitle } from '../../HomeV2/Title';
import { EASE, fadeUp, stagger, inView } from '../../HomeV2/motion';
import { AudienceSwitch, FinalCta, Hero, Note, PlanCard, PricingFaq, useAudienceParam, usePlanCards } from '../parts';

// Plain-language needs, each pointing at a plan. Options whose plan isn't on offer
// (e.g. no trial in this country) are left out.
const NEEDS = {
  influencer: [
    { key: 'look', label: 'Just looking around', why: 'Browse live briefs and use the basic Zap tools, free.', pick: (cs) => cs.find((c) => c.basic) },
    { key: 'try', label: 'Try every feature first', why: 'Every premium feature, free for a few days. No card.', pick: (cs) => cs.find((c) => c.trial) },
    { key: 'month', label: 'Pay month to month', why: 'Full marketplace and Zap Pro, no long commitment.', pick: (cs) => cs.find((c) => c.paid && c.planType === 'Monthly') },
    { key: 'save', label: 'Lowest price over a year', why: 'The same Premium plan for the lowest monthly price.', pick: (cs, best) => cs.find((c) => c.key === best) },
  ],
  brand: [
    { key: 'look', label: 'Exploring creators', why: 'Search creators, view reports and run your first paid brief, free.', pick: (cs) => cs.find((c) => c.basic) },
    { key: 'run', label: 'Running campaigns regularly', why: 'Unlimited campaigns, full reports and a dedicated Clan manager.', pick: (cs) => cs.find((c) => c.paid) },
  ],
};

/**
 * E, Plan finder: "What do you need?" options on the left, the matching plan on the
 * right as a recommended card, every plan underneath.
 */
const PlanFinder = () => {
  const [audience, setAudience] = useAudienceParam();
  const { cards, best } = usePlanCards().forAudience(audience);
  const options = NEEDS[audience].map((n) => ({ ...n, card: n.pick(cards, best) })).filter((n) => n.card);

  const [need, setNeed] = useState(null);
  // Start on the last option (the fullest plan); reset when the audience changes.
  useEffect(() => setNeed(null), [audience]);
  const chosen = options.find((o) => o.key === need) || options[options.length - 1];

  return (
    <>
      <Hero>
        <AudienceSwitch audience={audience} setAudience={setAudience} />
      </Hero>

      <section className="container pv2-finder" aria-labelledby="pv2-finder-title">
        <motion.div className="pv2-finder__ask" variants={stagger(0.08)} {...inView}>
          <SplitTitle id="pv2-finder-title" size="md" lines={[['What do'], ['you need?', 'bold']]} />
          <div className="pv2-finder__options" role="radiogroup" aria-label="What do you need?">
            {options.map((o) => {
              const on = o.key === chosen?.key;
              return (
                <motion.button
                  key={o.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`pv2-finder__opt${on ? ' is-on' : ''}`}
                  onClick={() => setNeed(o.key)}
                  variants={fadeUp}
                >
                  <span className="pv2-finder__dot" aria-hidden="true" />
                  <span>
                    <strong>{o.label}</strong>
                    <small>{o.why}</small>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        <div className="pv2-finder__pick" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {chosen && (
              <motion.div
                key={`${audience}-${chosen.key}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                <PlanCard card={chosen.card} featured badge="Recommended" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="container pv2-plans pv2-all" aria-labelledby="pv2-all-title">
        <motion.div variants={stagger(0.1)} {...inView}>
          <SplitTitle id="pv2-all-title" size="md" lines={[['All'], ['plans', 'bold']]} />
        </motion.div>
        <motion.div key={audience} className={`pv2-grid pv2-grid--${Math.min(cards.length, 4)}`} variants={stagger(0.08)} {...inView}>
          {cards.map((c) => (
            <PlanCard key={c.key} card={c} />
          ))}
        </motion.div>
        <Note audience={audience} />
      </section>

      <PricingFaq />
      <FinalCta audience={audience === 'brand' ? 'brands' : 'creators'} />
    </>
  );
};

export default PlanFinder;
