'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from 'framer-motion';
import { SplitTitle, PillLink } from '../HomeV2/Title';
import { EASE, fadeUp, stagger, inView } from '../HomeV2/motion';
import { groups, all, hero } from './content';

/**
 * FAQ page, built from the shared pieces of the other redesigned pages: hero with search
 * (as Blogs), group chips (as Case Studies, .csv-filters), and the home page's FAQ
 * accordion (.hv2-faq__*) beside a sticky side column. Search covers every group.
 * Page styles are .fq2-* in pages/_faq-v2.scss.
 */

export const Answer = ({ blocks }) =>
  blocks.map((b, i) => {
    if (b.type === 'list')
      return (
        <ul key={i}>
          {b.items.map((li, j) => (
            <li key={j}>{li}</li>
          ))}
        </ul>
      );
    if (b.type === 'sub')
      return (
        <div key={i} className="fq2-sub">
          {b.title && <strong>{b.title}</strong>}
          {b.text && <p>{b.text}</p>}
        </div>
      );
    if (b.type === 'inline')
      return (
        <p key={i}>
          {b.before}
          {b.img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="fq2-inline-img" src={b.img} alt="verified badge" width="22" height="22" />
          )}
          {b.after}
        </p>
      );
    if (b.type === 'img')
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} className="fq2-img" src={b.src} alt="" loading="lazy" />
      );
    return <p key={i}>{b.text}</p>;
  });

/** One accordion row, styled like the home page FAQ. */
export const Item = ({ f, open, onToggle, showGroup }) => (
  <motion.li
    layout="position"
    className={`hv2-faq__item${open ? ' is-open' : ''}`}
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } }}
    exit={{ opacity: 0, transition: { duration: 0.15 } }}
  >
    <h3>
      <button type="button" id={`q-${f.id}`} aria-expanded={open} aria-controls={`a-${f.id}`} onClick={onToggle}>
        {showGroup && <span className="hv2-faq__tag">{f.groupLabel}</span>}
        <span className="hv2-faq__q">{f.q}</span>
        <motion.span className="hv2-faq__icon" aria-hidden="true" animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.3, ease: EASE }}>
          <i className="bi bi-plus-lg" />
        </motion.span>
      </button>
    </h3>
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={`a-${f.id}`}
          role="region"
          aria-labelledby={`q-${f.id}`}
          className="hv2-faq__a fq2-a"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1, transition: { duration: 0.4, ease: EASE } }}
          exit={{ height: 0, opacity: 0, transition: { duration: 0.25, ease: EASE } }}
        >
          <Answer blocks={f.blocks} />
        </motion.div>
      )}
    </AnimatePresence>
  </motion.li>
);

const FaqV2 = ({ className = '' }) => {
  const [groupKey, setGroupKey] = useState(groups[0].key);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const query = q.trim().toLowerCase();
  const group = groups.find((g) => g.key === groupKey);

  const shown = useMemo(() => {
    if (!query) return group.items.map((it) => ({ ...it, groupLabel: group.label }));
    return all.filter((f) => f.q.toLowerCase().includes(query) || f.text.includes(query));
  }, [query, group]);

  const pickGroup = (key) => {
    setGroupKey(key);
    setOpen(null);
    setQ('');
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className={`hv2 fq2 ${className}`}>
        <section className="fq2-hero">
          <motion.div className="container" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
            <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
              {hero.eyebrow}
            </motion.span>
            <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
            <motion.p className="fq2-hero__text" variants={fadeUp}>
              {hero.text}
            </motion.p>
            <motion.label className="bv2-search fq2-search" variants={fadeUp}>
              <i className="bi bi-search" aria-hidden="true" />
              <span className="visually-hidden">Search all questions</span>
              <input
                type="search"
                placeholder="Search all questions"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setOpen(null);
                }}
              />
            </motion.label>
          </motion.div>
        </section>

        <section className="container fq2-body">
          <div className="csv-filters fq2-chips" role="toolbar" aria-label="Question groups">
            <LayoutGroup id="fq2-groups">
              {groups.map((g) => {
                const on = !query && g.key === groupKey;
                return (
                  <button key={g.key} type="button" aria-pressed={on} className={on ? 'is-active' : undefined} onClick={() => pickGroup(g.key)}>
                    {on && <motion.span layoutId="fq2-chip" className="csv-filters__pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                    <span className="csv-filters__label">{g.label}</span>
                    <span className="csv-filters__count">{g.items.length}</span>
                  </button>
                );
              })}
            </LayoutGroup>
          </div>

          <div className="fq2-layout">
            <aside className="fq2-side">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={query ? 'search' : groupKey}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                >
                  {query ? (
                    <SplitTitle size="md" onMount lines={[['Search'], ['results', 'bold']]} />
                  ) : (
                    <SplitTitle size="md" onMount lines={group.title} />
                  )}
                  <p className="fq2-side__count" aria-live="polite">
                    {query ? (
                      <>
                        <strong>{shown.length}</strong> {shown.length === 1 ? 'answer' : 'answers'} for “{q.trim()}”
                      </>
                    ) : (
                      <>
                        <strong>{shown.length}</strong> questions
                      </>
                    )}
                  </p>
                </motion.div>
              </AnimatePresence>
              <motion.div className="fq2-side__help" variants={fadeUp} {...inView}>
                <p>Still have questions?</p>
                <PillLink to="/contact_us" variant="outline">
                  Contact us
                </PillLink>
              </motion.div>
            </aside>

            <div className="fq2-main">
              <ul className="hv2-faq__list fq2-list">
                <AnimatePresence mode="popLayout" initial={false}>
                  {shown.map((f) => (
                    <Item key={f.id} f={f} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} showGroup={Boolean(query)} />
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
                <motion.p className="fq2-note" variants={fadeUp} {...inView}>
                  <strong>Please note:</strong> {group.note}
                </motion.p>
              )}
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
};

export default FaqV2;
