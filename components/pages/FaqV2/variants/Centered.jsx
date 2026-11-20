'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { SplitTitle, PillLink } from '../../HomeV2/Title';
import { fadeUp, stagger, inView } from '../../HomeV2/motion';
import { groups, all, hero } from '../content';
import { Item } from '../index';

/** Variation A, centred help centre: one centred column, big search, chips, accordion, contact card. */
const Centered = () => {
  const [groupKey, setGroupKey] = useState(groups[0].key);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const query = q.trim().toLowerCase();
  const group = groups.find((g) => g.key === groupKey);
  const shown = useMemo(
    () => (query ? all.filter((f) => f.q.toLowerCase().includes(query) || f.text.includes(query)) : group.items),
    [query, group]
  );

  return (
    <>
      <section className="fqa-hero">
        <motion.div className="container fqa-hero__inner" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
          <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
            {hero.eyebrow}
          </motion.span>
          <SplitTitle as="h1" size="xl" onMount lines={[['How can we'], ['help you?', 'bold']]} />
          <motion.p className="fqa-hero__text" variants={fadeUp}>
            {hero.text}
          </motion.p>
          <motion.label className="bv2-search fqa-search" variants={fadeUp}>
            <i className="bi bi-search" aria-hidden="true" />
            <span className="visually-hidden">Search all questions</span>
            <input type="search" placeholder="Search all questions" value={q} onChange={(e) => { setQ(e.target.value); setOpen(null); }} />
          </motion.label>
        </motion.div>
      </section>

      <section className="container fqa-body">
        <div className="csv-filters fqa-chips" role="toolbar" aria-label="Question groups">
          <LayoutGroup id="fqa-groups">
            {groups.map((g) => {
              const on = !query && g.key === groupKey;
              return (
                <button key={g.key} type="button" aria-pressed={on} className={on ? 'is-active' : undefined} onClick={() => { setGroupKey(g.key); setQ(''); setOpen(null); }}>
                  {on && <motion.span layoutId="fqa-chip" className="csv-filters__pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                  <span className="csv-filters__label">{g.label}</span>
                  <span className="csv-filters__count">{g.items.length}</span>
                </button>
              );
            })}
          </LayoutGroup>
        </div>

        <p className="fqa-count" aria-live="polite">
          {query ? (
            <>
              <strong>{shown.length}</strong> {shown.length === 1 ? 'answer' : 'answers'} for “{q.trim()}”
            </>
          ) : (
            <>
              <strong>{shown.length}</strong> questions for {group.label.toLowerCase()}
            </>
          )}
        </p>

        <ul className="hv2-faq__list fqa-list">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((f) => (
              <Item key={f.id} f={{ ...f, groupLabel: f.groupLabel || group.label }} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} showGroup={Boolean(query)} />
            ))}
          </AnimatePresence>
        </ul>
        {query && !shown.length && (
          <div className="bv2-empty">
            <p>No answers match that search.</p>
            <button type="button" className="hv2-pill hv2-pill--outline" onClick={() => setQ('')}>
              Clear search
            </button>
          </div>
        )}
        {!query && group.note && (
          <p className="fq2-note fqa-note">
            <strong>Please note:</strong> {group.note}
          </p>
        )}

        <motion.div className="fqa-contact" variants={fadeUp} {...inView}>
          <span className="fqa-contact__icon" aria-hidden="true">
            <i className="bi bi-chat-dots" />
          </span>
          <h2>Still have questions?</h2>
          <p>Our team is happy to help.</p>
          <PillLink to="/contact_us">Contact us</PillLink>
        </motion.div>
      </section>
    </>
  );
};

export default Centered;
