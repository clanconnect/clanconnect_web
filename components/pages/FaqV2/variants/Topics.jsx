'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { SplitTitle, PillLink } from '../../HomeV2/Title';
import { fadeUp, stagger, inView } from '../../HomeV2/motion';
import { groups, hero } from '../content';
import { Item } from '../index';

/**
 * Variation B, topic cards first: three large cards (count + first questions) that jump to
 * their section; then every group as its own section with a two-line title, on one page.
 */
const ICONS = { influencers: 'bi-person-video3', brands: 'bi-briefcase', campaigns: 'bi-megaphone' };

const Topics = () => {
  const [open, setOpen] = useState(null);
  // Open first, then scroll once the answer has started opening (a scroll started in the
  // same tick gets cut short by the layout change).
  const go = (key, id) => {
    if (id) setOpen(id);
    setTimeout(() => {
      const target = (id && document.getElementById(`q-${id}`)) || document.getElementById(`fqb-${key}`);
      if (!target) return;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - (id ? 160 : 80), behavior: 'smooth' });
    }, 60);
  };

  return (
    <>
      <section className="fq2-hero">
        <motion.div className="container" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
          <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
            {hero.eyebrow}
          </motion.span>
          <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
          <motion.p className="fq2-hero__text" variants={fadeUp}>
            {hero.text}
          </motion.p>
        </motion.div>
      </section>

      <section className="container fqb-topics">
        <motion.ul className="fqb-cards" variants={stagger(0.1, 0.3)} initial="hidden" animate="show">
          {groups.map((g) => (
            <motion.li key={g.key} variants={fadeUp}>
              <div className="fqb-card">
                <span className="fqb-card__icon" aria-hidden="true">
                  <i className={`bi ${ICONS[g.key]}`} />
                </span>
                <h2>{g.label}</h2>
                <p className="fqb-card__count">
                  {g.items.length} {g.items.length === 1 ? 'question' : 'questions'}
                </p>
                <ul className="fqb-card__peek">
                  {g.items.slice(0, 3).map((f) => (
                    <li key={f.id}>
                      <button type="button" onClick={() => go(g.key, f.id)}>
                        {f.q}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className="fqb-card__all" onClick={() => go(g.key)}>
                  See all <i className="bi bi-arrow-down" aria-hidden="true" />
                </button>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </section>

      {groups.map((g) => (
        <section key={g.key} id={`fqb-${g.key}`} className="container fqb-section" aria-labelledby={`fqb-${g.key}-title`}>
          <motion.div className="bv2-list__head" variants={stagger(0.1)} {...inView}>
            <SplitTitle id={`fqb-${g.key}-title`} lines={g.title} />
            <motion.p className="bv2-list__count" variants={fadeUp}>
              <strong>{g.items.length}</strong> {g.items.length === 1 ? 'question' : 'questions'}
            </motion.p>
          </motion.div>
          <ul className="hv2-faq__list fqb-list">
            {g.items.map((f) => (
              <Item key={f.id} f={{ ...f, groupLabel: g.label }} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} />
            ))}
          </ul>
          {g.note && (
            <p className="fq2-note">
              <strong>Please note:</strong> {g.note}
            </p>
          )}
        </section>
      ))}

      <section className="container fqb-end">
        <motion.div className="fqb-end__inner" variants={fadeUp} {...inView}>
          <p>Still have questions?</p>
          <PillLink to="/contact_us">Contact us</PillLink>
        </motion.div>
      </section>
    </>
  );
};

export default Topics;
