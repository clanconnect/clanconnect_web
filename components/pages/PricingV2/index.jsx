'use client';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { stagger } from '../HomeV2/motion';
import { compare } from './content';
import { AudienceSwitch, CompareTable, FinalCta, Hero, Note, PlanCard, PricingFaq, useAudienceParam, usePlanCards } from './parts';

/**
 * Pricing page (layout A: plan cards, comparison table, FAQ). The building blocks are in
 * parts.jsx; other layouts are previewed at /pricing/preview/a-d (variants/).
 * Page styles are .pv2-* in pages/_pricing-v2.scss.
 */
export const PricingCards = () => {
  const [audience, setAudience] = useAudienceParam();
  const { cards, best, showCompare } = usePlanCards().forAudience(audience);

  return (
    <>
      <Hero>
        <AudienceSwitch audience={audience} setAudience={setAudience} />
      </Hero>

      <section className="container pv2-plans" aria-label="Plans">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={audience}
            className={`pv2-grid pv2-grid--${Math.min(cards.length, 4)}`}
            variants={stagger(0.08)}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            {cards.map((c) => (
              <PlanCard key={c.key} card={c} featured={c.key === best} />
            ))}
          </motion.div>
        </AnimatePresence>
        <Note audience={audience} />
      </section>

      {showCompare && <CompareTable key={audience} table={compare[audience]} />}
      <PricingFaq />
      <FinalCta audience={audience === 'brand' ? 'brands' : 'creators'} />
    </>
  );
};

const PricingV2 = ({ className = '' }) => (
  <MotionConfig reducedMotion="user">
    <main className={`hv2 pv2 ${className}`}>
      <PricingCards />
    </main>
  </MotionConfig>
);

export default PricingV2;
