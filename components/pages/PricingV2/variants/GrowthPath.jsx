'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { fadeUp, stagger } from '../../HomeV2/motion';
import { compare } from '../content';
import { AudienceSwitch, CompareTable, FinalCta, Hero, Note, PlanCard, PricingFaq, useAudienceParam, usePlanCards } from '../parts';

// What each step means along the path.
const stepLabel = (c, best) => (c.basic ? 'Start free' : c.trial ? 'Try everything' : c.key === best ? 'Save the most' : 'Grow');

/**
 * G, Growth path: the plans as steps on a line (Start free → Try everything → Grow →
 * Save the most). Picking a step shows that plan's card underneath. Starts on best value.
 */
const GrowthPath = () => {
  const [audience, setAudience] = useAudienceParam();
  const { cards, best, showCompare } = usePlanCards().forAudience(audience);
  const [step, setStep] = useState(null);
  useEffect(() => setStep(null), [audience]);
  const fallback = cards.find((c) => c.key === best) || cards.find((c) => c.paid) || cards[0];
  const current = cards.find((c) => c.key === step) || fallback;
  const index = cards.indexOf(current);

  return (
    <>
      <Hero>
        <AudienceSwitch audience={audience} setAudience={setAudience} />
      </Hero>

      <section className="container pv2-plans pv2-path" aria-label="Plans">
        <motion.ol
          key={audience}
          className="pv2-path__steps"
          style={{ '--pv2-steps': cards.length, '--pv2-progress': cards.length > 1 ? index / (cards.length - 1) : 1 }}
          variants={stagger(0.08)}
          initial="hidden"
          animate="show"
        >
          <span className="pv2-path__line" aria-hidden="true">
            <span />
          </span>
          {cards.map((c, i) => {
            const on = c.key === current?.key;
            return (
              <motion.li key={c.key} variants={fadeUp}>
                <button type="button" className={`pv2-path__step${on ? ' is-on' : ''}${i < index ? ' is-past' : ''}`} aria-pressed={on} onClick={() => setStep(c.key)}>
                  <span className="pv2-path__dot">{i + 1}</span>
                  <small>{stepLabel(c, best)}</small>
                  <strong>{c.name}</strong>
                  <span className="pv2-path__price">
                    {c.price.main}
                    {c.price.suffix ? ` ${c.price.suffix}` : ''}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </motion.ol>

        <div className="pv2-path__panel" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {current && (
              <motion.div key={`${audience}-${current.key}`} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                <PlanCard card={current} featured={current.key === best} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Note audience={audience} />
      </section>

      {showCompare && <CompareTable key={audience} table={compare[audience]} />}
      <PricingFaq />
      <FinalCta audience={audience === 'brand' ? 'brands' : 'creators'} />
    </>
  );
};

export default GrowthPath;
