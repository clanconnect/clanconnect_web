'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { SplitTitle, PillLink } from '../../HomeV2/Title';
import { EASE, fadeUp, stagger } from '../../HomeV2/motion';
import { groups, all, hero } from '../content';
import { Answer } from '../index';

/**
 * Variation C, questions and answer side by side: the group's questions as a clean list on
 * the left; the chosen answer in a sticky panel on the right (like documentation). On small
 * screens the answer opens under its question instead.
 */
const Docs = () => {
  const [groupKey, setGroupKey] = useState(groups[0].key);
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const group = groups.find((g) => g.key === groupKey);
  const shown = useMemo(
    () => (query ? all.filter((f) => f.q.toLowerCase().includes(query) || f.text.includes(query)) : group.items.map((f) => ({ ...f, groupLabel: group.label }))),
    [query, group]
  );
  const [pick, setPick] = useState(null);
  const current = shown.find((f) => f.id === pick) || shown[0];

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

      <section className="container fqc-body">
        <div className="fqc-bar">
          <div className="csv-filters fqc-chips" role="toolbar" aria-label="Question groups">
            <LayoutGroup id="fqc-groups">
              {groups.map((g) => {
                const on = !query && g.key === groupKey;
                return (
                  <button key={g.key} type="button" aria-pressed={on} className={on ? 'is-active' : undefined} onClick={() => { setGroupKey(g.key); setQ(''); setPick(null); }}>
                    {on && <motion.span layoutId="fqc-chip" className="csv-filters__pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                    <span className="csv-filters__label">{g.label}</span>
                    <span className="csv-filters__count">{g.items.length}</span>
                  </button>
                );
              })}
            </LayoutGroup>
          </div>
          <label className="bv2-search fqc-search">
            <i className="bi bi-search" aria-hidden="true" />
            <span className="visually-hidden">Search all questions</span>
            <input type="search" placeholder="Search all questions" value={q} onChange={(e) => { setQ(e.target.value); setPick(null); }} />
          </label>
        </div>

        <div className="fqc-layout">
          <LayoutGroup id="fqc-list">
            <ul className="fqc-list" aria-label="Questions">
              {shown.map((f) => {
                const on = current?.id === f.id;
                return (
                  <li key={f.id}>
                    <button type="button" className={`fqc-q${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => setPick(f.id)}>
                      {on && <motion.span layoutId="fqc-hl" className="fqc-q__hl" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
                      {query && <span className="hv2-faq__tag">{f.groupLabel}</span>}
                      <span className="fqc-q__text">{f.q}</span>
                      <i className="bi bi-arrow-right" aria-hidden="true" />
                    </button>
                    {/* Small screens: the answer opens in place. */}
                    {on && (
                      <div className="fqc-inline hv2-faq__a fq2-a">
                        <Answer blocks={f.blocks} />
                      </div>
                    )}
                  </li>
                );
              })}
              {query && !shown.length && <li className="bv2-empty">No answers match that search.</li>}
            </ul>
          </LayoutGroup>

          <aside className="fqc-panel" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {current && (
                <motion.article
                  key={current.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  <span className="hv2-faq__tag">{current.groupLabel}</span>
                  <h2>{current.q}</h2>
                  <div className="hv2-faq__a fq2-a fqc-answer">
                    <Answer blocks={current.blocks} />
                  </div>
                </motion.article>
              )}
            </AnimatePresence>
            <div className="fqc-panel__help">
              <span>Still have questions?</span>
              <PillLink to="/contact_us" variant="outline">
                Contact us
              </PillLink>
            </div>
          </aside>
        </div>
        {!query && group.note && (
          <p className="fq2-note">
            <strong>Please note:</strong> {group.note}
          </p>
        )}
      </section>
    </>
  );
};

export default Docs;
