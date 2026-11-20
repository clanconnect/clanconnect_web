'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from '@/lib/router';
import { SplitTitle } from '../../HomeV2/Title';
import { EASE, fadeUp, stagger, inView } from '../../HomeV2/motion';
import { compare, hero, LOGIN_URL } from '../content';
import { AudienceSwitch, CompareTable, FinalCta, Note, PlanCard, PricingFaq, useAudienceParam, usePlanCards } from '../parts';

/** One plan as a slim row; "Details" opens its feature lists. */
const Row = ({ card, best }) => {
  const [open, setOpen] = useState(false);
  const id = `pv2-row-${card.key}`;
  return (
    <motion.li className={`pv2-row${open ? ' is-open' : ''}`} variants={fadeUp}>
      <div className="pv2-row__main">
        <div className="pv2-row__name">
          <strong>{card.name}</strong>
          {best ? <em>Best value</em> : card.discount > 0 && <em className="is-save">Save {card.discount}%</em>}
        </div>
        <div className="pv2-row__price">
          {card.price.strike && <s>{card.price.strike}</s>}
          <strong>{card.price.main}</strong>
          {card.price.suffix && <small>{card.price.suffix}</small>}
          {card.price.perMonth && <span>{card.price.perMonth}</span>}
        </div>
        <p className="pv2-row__note">{card.price.note}</p>
        <div className="pv2-row__actions">
          <button type="button" className="pv2-row__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
            Details <i className={`bi bi-chevron-${open ? 'up' : 'down'}`} aria-hidden="true" />
          </button>
          <Link className={`hv2-pill hv2-pill--${card.paid ? 'dark' : 'outline'}`} to={LOGIN_URL}>
            {card.cta}
          </Link>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className="pv2-row__more"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, transition: { duration: 0.4, ease: EASE } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
          >
            <div className="pv2-row__lists">
              {card.highlights.length > 0 && (
                <ul>
                  {card.highlights.map((h) => (
                    <li key={h}>
                      <i className="bi bi-check2-circle" aria-hidden="true" /> {h}
                    </li>
                  ))}
                </ul>
              )}
              {card.zap.items.length > 0 && (
                <div>
                  <p>
                    <i className="bi bi-lightning-charge-fill" aria-hidden="true" /> {card.zap.heading}
                  </p>
                  <ul>
                    {card.zap.items.map((z) => (
                      <li key={z}>
                        <i className="bi bi-check2" aria-hidden="true" /> {z}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
};

/**
 * F, Spotlight + rows: hero text on the left, the best-value plan spotlighted on the right,
 * then every plan as a slim row that expands to its features.
 */
const SpotlightRows = () => {
  const [audience, setAudience] = useAudienceParam();
  const { cards, best, showCompare } = usePlanCards().forAudience(audience);
  const spot = cards.find((c) => c.key === best) || cards.find((c) => c.paid) || cards[0];

  return (
    <>
      <section className="pv2-split">
        <div className="container pv2-split__grid">
          <motion.div className="pv2-split__copy" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
            <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
              {hero.eyebrow}
            </motion.span>
            <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
            <motion.p className="pv2-hero__text" variants={fadeUp}>
              {hero.text}
            </motion.p>
            <AudienceSwitch audience={audience} setAudience={setAudience} />
          </motion.div>
          <div className="pv2-split__spot">
            <AnimatePresence mode="wait" initial={false}>
              {spot && (
                <motion.div key={`${audience}-${spot.key}`} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                  <PlanCard card={spot} featured badge={spot.key === best ? 'Best value' : 'Most popular'} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="container pv2-plans pv2-rows" aria-labelledby="pv2-rows-title">
        <motion.div variants={stagger(0.1)} {...inView}>
          <SplitTitle id="pv2-rows-title" size="md" lines={[['Every'], ['plan', 'bold']]} />
        </motion.div>
        <motion.ul key={audience} className="pv2-rows__list" variants={stagger(0.06)} initial="hidden" animate="show">
          {cards.map((c) => (
            <Row key={c.key} card={c} best={c.key === best} />
          ))}
        </motion.ul>
        <Note audience={audience} />
      </section>

      {showCompare && <CompareTable key={audience} table={compare[audience]} />}
      <PricingFaq />
      <FinalCta audience={audience === 'brand' ? 'brands' : 'creators'} />
    </>
  );
};

export default SpotlightRows;
