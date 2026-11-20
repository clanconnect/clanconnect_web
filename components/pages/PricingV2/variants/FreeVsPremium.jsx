'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from '@/lib/router';
import { stagger, fadeUp } from '../../HomeV2/motion';
import { compare, LOGIN_URL } from '../content';
import { AudienceSwitch, CompareTable, FinalCta, Hero, Note, PlanCard, PricingFaq, useAudienceParam, usePlanCards } from '../parts';

const PERIOD = { Monthly: 'Monthly', Quarterly: 'Quarterly', 'Half-Yearly': 'Half-yearly', Annually: 'Yearly', 'Annual Plan': 'Yearly' };

/**
 * D, Free vs Premium: two cards. Premium carries a billing switch over the paid plans
 * (e.g. Monthly / Yearly), starting on the best-value one; a free trial, when offered,
 * is a banner above the cards.
 */
const FreeVsPremium = () => {
  const [audience, setAudience] = useAudienceParam();
  const { cards, best, showCompare } = usePlanCards().forAudience(audience);
  const free = cards.find((c) => c.basic);
  const trial = cards.find((c) => c.trial);
  const paid = cards.filter((c) => c.paid);

  const [pick, setPick] = useState(null);
  // Start on the best-value plan; reset when the audience or the plan list changes.
  const paidKeys = paid.map((c) => c.key).join();
  useEffect(() => setPick(best ?? paid[0]?.key ?? null), [audience, paidKeys]); // eslint-disable-line react-hooks/exhaustive-deps
  const premium = paid.find((c) => c.key === pick) || paid[0];

  return (
    <>
      <Hero>
        <AudienceSwitch audience={audience} setAudience={setAudience} />
      </Hero>

      <section className="container pv2-plans" aria-label="Plans">
        {trial && (
          <motion.div className="pv2-trial" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <i className="bi bi-gift" aria-hidden="true" />
            <p>
              <strong>Try Premium free{trial.price.suffix ? ` ${trial.price.suffix}` : ''}.</strong> {trial.price.note}
            </p>
            <Link className="hv2-pill hv2-pill--dark" to={LOGIN_URL}>
              {trial.cta}
            </Link>
          </motion.div>
        )}

        <motion.div key={audience} className="pv2-grid pv2-grid--2" variants={stagger(0.08)} initial="hidden" animate="show">
          {free && <PlanCard card={free} />}
          {premium && (
            <motion.div className="pv2-premium" variants={fadeUp}>
              {paid.length > 1 && (
                <div className="hv2-switch pv2-billing" role="radiogroup" aria-label="Billing period">
                  {paid.map((c) => {
                    const on = c.key === premium.key;
                    return (
                      <button key={c.key} type="button" role="radio" aria-checked={on} className={on ? 'is-active' : undefined} onClick={() => setPick(c.key)}>
                        {on && <motion.span layoutId="pv2-billing" className="hv2-switch__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                        <span className="hv2-switch__label">
                          {PERIOD[c.planType] || c.name}
                          {c.discount > 0 && <em> −{c.discount}%</em>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <AnimatePresence mode="wait" initial={false}>
                {/* Variant labels (not values), so the card's own fade-up runs on each swap. */}
                <motion.div key={premium.key} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
                  <PlanCard card={{ ...premium, name: `Premium · ${premium.name}` }} featured badge={premium.key === best ? 'Best value' : null} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </motion.div>
        <Note audience={audience} />
      </section>

      {showCompare && <CompareTable key={audience} table={compare[audience]} />}
      <PricingFaq />
      <FinalCta audience={audience === 'brand' ? 'brands' : 'creators'} />
    </>
  );
};

export default FreeVsPremium;
