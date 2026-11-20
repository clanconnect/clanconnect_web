'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SplitTitle } from '../../HomeV2/Title';
import { EASE, fadeUp, stagger, inView } from '../../HomeV2/motion';
import { compare } from '../content';
import { CompareTable, FinalCta, Hero, Note, PlanCard, PricingFaq, usePlanCards } from '../parts';

const BLOCKS = [
  { key: 'influencer', id: 'creator-plans', title: [['For'], ['Creators', 'bold']], text: 'Get discovered, apply to campaigns and grow with Zap.' },
  { key: 'brand', id: 'brand-plans', title: [['For'], ['Brands', 'bold']], text: 'Find creators, run campaigns and track every result.' },
];

/** One audience: heading, cards, and the full comparison behind a "See all features" toggle. */
const Block = ({ block, data }) => {
  const [open, setOpen] = useState(false);
  const { cards, best, showCompare } = data;
  const tableId = `${block.id}-features`;

  return (
    <section id={block.id} className="container pv2-block" aria-labelledby={`${block.id}-title`}>
      <motion.div className="pv2-block__head" variants={stagger(0.1)} {...inView}>
        <SplitTitle id={`${block.id}-title`} size="md" lines={block.title} />
        <motion.p variants={fadeUp}>{block.text}</motion.p>
      </motion.div>

      <motion.div className={`pv2-grid pv2-grid--${Math.min(cards.length, 4)}`} variants={stagger(0.08)} {...inView}>
        {cards.map((c) => (
          <PlanCard key={c.key} card={c} featured={c.key === best} />
        ))}
      </motion.div>

      {showCompare && (
        <div className="pv2-block__more">
          <button type="button" className="hv2-pill hv2-pill--outline" aria-expanded={open} aria-controls={tableId} onClick={() => setOpen((v) => !v)}>
            {open ? 'Hide features' : 'See all features'}
            <i className={`bi bi-chevron-${open ? 'up' : 'down'}`} aria-hidden="true" />
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={tableId}
                className="pv2-block__table"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1, transition: { duration: 0.45, ease: EASE } }}
                exit={{ height: 0, opacity: 0, transition: { duration: 0.25, ease: EASE } }}
              >
                <CompareTable bare table={compare[block.key]} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      <Note audience={block.key} />
    </section>
  );
};

/**
 * B, Both audiences: no switch. Creator plans, then brand plans, each with its own
 * heading; the full comparison opens under each. Jump links in the hero.
 */
const BothAudiences = () => {
  const { forAudience } = usePlanCards();
  return (
    <>
      <Hero>
        <motion.nav className="pv2-jump" aria-label="Plans for" variants={fadeUp}>
          {BLOCKS.map((b) => (
            <a key={b.key} href={`#${b.id}`} className="hv2-pill hv2-pill--outline">
              {b.key === 'brand' ? 'Brand plans' : 'Creator plans'}
              <i className="bi bi-arrow-down" aria-hidden="true" />
            </a>
          ))}
        </motion.nav>
      </Hero>
      {BLOCKS.map((b) => (
        <Block key={b.key} block={b} data={forAudience(b.key)} />
      ))}
      <PricingFaq />
      <FinalCta audience="brands" />
    </>
  );
};

export default BothAudiences;
