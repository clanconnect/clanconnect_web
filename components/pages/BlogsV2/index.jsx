'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useInView, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/router';
import { SplitTitle, PillLink } from '../HomeV2/Title';
import { EASE, fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { posts, featured, rest, hero } from './content';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

// Parallax: desktop/tablet only, and never under reduced motion.
const PARALLAX_OK = `${MOTION_OK} and (min-width: 768px)`;

/**
 * Scrubbed GSAP parallax: the `.bv2-parallax` layer inside the returned ref is taller
 * than its frame and drifts slower than the page, so the frame reads like a window.
 */
const useParallax = (amount = 7) => {
  const frame = useRef(null);
  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(PARALLAX_OK, () => {
      gsap.fromTo(
        frame.current.querySelector('.bv2-parallax'),
        { yPercent: -amount },
        { yPercent: amount, ease: 'none', scrollTrigger: { trigger: frame.current, start: 'top bottom', end: 'bottom top', scrub: true } }
      );
    });
    return () => mm.revert();
  }, [amount]);
  return frame;
};

// Photo wipe: the frame opens from the bottom edge up.
const wipe = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.1, ease: EASE } },
};

const Meta = ({ p }) => (
  <p className="bv2-meta">
    <span>{p.author}</span>
    <span aria-hidden="true">·</span>
    <span>{p.minutes} min read</span>
  </p>
);

// Widest each cover is shown (CSS px), and its box height for object-fit: cover (parallax adds 16%).
const COVER = { deck: [600, 420], feature: [680, 520], card: [440, 300] };
// eslint-disable-next-line @next/next/no-img-element
const Cover = ({ p, eager, slot = 'card' }) => (
  <img {...optimizedImg(p.image, COVER[slot][0], { cover: COVER[slot][1] })} alt="" loading={eager ? 'eager' : 'lazy'} draggable="false" />
);

/**
 * Hero deck: the latest covers stacked like cards. Every few seconds the top card
 * flies off and tucks in at the back. Pauses on hover/focus, off-screen, and under
 * reduced motion (then it is a still stack). The top card links to its post.
 */
const DECK = posts.slice(0, 5);
const DECK_MS = 3400;
// Where a card sits `depth` places back in the pile: up, slightly right, tilted, smaller.
const pose = (depth) => ({ x: `${depth * 4}%`, y: -depth * 30, rotate: depth * 3.5, scale: 1 - depth * 0.07 });

const CoverDeck = () => {
  // `from` is the card that was in front before the last turn; it flies off only on a forward turn.
  const [{ top, from, dir }, setDeck] = useState({ top: 0, from: null, dir: 1 });
  const goTo = useCallback(
    (next, d) => setDeck((s) => (next === s.top ? s : { top: next, from: s.top, dir: d ?? (next > s.top ? 1 : -1) })),
    []
  );
  const step = useCallback(
    (d) => setDeck((s) => ({ top: (s.top + d + DECK.length) % DECK.length, from: s.top, dir: d })),
    []
  );
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.3 });

  useEffect(() => {
    if (reduce || paused || !visible) return undefined;
    // Restarts after every turn, so a manual turn gets a full interval before the next auto one.
    const t = setTimeout(() => step(1), DECK_MS);
    return () => clearTimeout(t);
  }, [reduce, paused, visible, top, step]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  };

  const front = DECK[top];

  return (
    <motion.div
      ref={ref}
      className="bv2-deck"
      initial={{ opacity: 0, y: 60, rotate: 6 }}
      animate={{ opacity: 1, y: 0, rotate: 0, transition: { duration: 1.1, ease: EASE, delay: 0.35 } }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Latest articles"
    >
      <div className="bv2-deck__stack">
        {DECK.map((p, i) => {
          const depth = (i - top + DECK.length) % DECK.length; // 0 = front
          const leaving = i === from && dir > 0 && depth !== 0; // was in front, just turned away
          return (
            <motion.div
              key={p.id}
              className="bv2-deck__card"
              aria-hidden={depth !== 0}
              initial={false}
              animate={
                leaving && !reduce
                  ? {
                      // Fly up and out to the right, then slide in behind the pile.
                      x: ['0%', '70%', pose(depth).x],
                      y: [0, -40, pose(depth).y],
                      rotate: [0, 14, pose(depth).rotate],
                      scale: [1, 0.95, pose(depth).scale],
                      zIndex: [DECK.length + 1, DECK.length + 1, 0],
                      opacity: [1, 1, 0],
                      transition: { duration: 0.9, ease: EASE, times: [0, 0.45, 1] },
                    }
                  : {
                      ...pose(depth),
                      zIndex: DECK.length - depth,
                      opacity: depth > 2 ? 0 : 1,
                      transition: { duration: 0.8, ease: EASE },
                    }
              }
            >
              <Cover p={p} eager={depth < 3} slot="deck" />
            </motion.div>
          );
        })}
      </div>

      {/* Caption for the front card; crossfades as the deck turns. */}
      <Link to={front.href} className="bv2-deck__caption">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={front.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.25 } }}
          >
            {front.title}
          </motion.span>
        </AnimatePresence>
        <i className="bi bi-arrow-up-right" aria-hidden="true" />
      </Link>

      <div className="bv2-deck__nav">
        <button type="button" className="bv2-deck__arrow" onClick={() => step(-1)} aria-label="Previous article">
          <i className="bi bi-arrow-left" aria-hidden="true" />
        </button>
        <div className="bv2-deck__dots">
          {DECK.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={i === top ? 'is-on' : undefined}
              onClick={() => goTo(i)}
              aria-label={`Show article ${i + 1} of ${DECK.length}`}
              aria-current={i === top ? 'true' : undefined}
            />
          ))}
        </div>
        <button type="button" className="bv2-deck__arrow" onClick={() => step(1)} aria-label="Next article">
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
};

const Hero = () => (
  <section className="bv2-hero">
    <div className="container bv2-hero__grid">
      <motion.div className="bv2-hero__copy" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
        <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
          {hero.eyebrow}
        </motion.span>
        <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
        <motion.p className="bv2-hero__text" variants={fadeUp}>
          {hero.text}
        </motion.p>
        <motion.p className="bv2-hero__stat" variants={fadeUp}>
          <strong>{posts.length}</strong> articles from the ClanConnect team
        </motion.p>
      </motion.div>
      <CoverDeck />
    </div>
  </section>
);

/** The newest post, large: cover (wipe-in + parallax) on the left, copy on the right. */
const Featured = () => {
  const p = featured;
  const frame = useParallax(6);
  return (
    <section className="container bv2-feature-wrap" aria-labelledby="bv2-feature-title">
      <motion.article className="bv2-feature" variants={stagger(0.1, 0.15)} {...inView}>
        <motion.div ref={frame} className="bv2-feature__media" variants={wipe}>
          <Link to={p.href} tabIndex={-1} aria-hidden="true" className="bv2-parallax">
            <Cover p={p} eager slot="feature" />
          </Link>
        </motion.div>
        <div className="bv2-feature__copy">
          <motion.span className="bv2-feature__badge" variants={fadeUp}>
            <span className="bv2-feature__pulse" aria-hidden="true" /> Latest post
          </motion.span>
          <motion.h2 id="bv2-feature-title" variants={fadeUp}>
            <Link to={p.href}>{p.title}</Link>
          </motion.h2>
          <motion.p className="bv2-feature__excerpt" variants={fadeUp}>
            {p.excerpt}
          </motion.p>
          <motion.div variants={fadeUp}>
            <Meta p={p} />
          </motion.div>
          <motion.div variants={fadeUp}>
            <PillLink to={p.href}>Read the article</PillLink>
          </motion.div>
        </div>
      </motion.article>
    </section>
  );
};

/** One post. Reveals when scrolled to (staggered by column), photo wipes in and parallaxes. */
/** `instant`: once the visitor has searched, cards that (re)appear animate in straight away. */
export const Card = ({ p, i, instant }) => {
  const frame = useParallax(7);
  const play = instant ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.25 } };
  return (
    <motion.li
      layout
      className="bv2-card"
      initial="hidden"
      {...play}
      variants={{
        hidden: { opacity: 0, y: 48 },
        show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE, delay: (i % 3) * 0.1 } },
      }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ layout: { duration: 0.5, ease: EASE } }}
    >
      <Link to={p.href} className="bv2-card__link">
        <motion.div
          ref={frame}
          className="bv2-card__media"
          variants={{
            hidden: wipe.hidden,
            show: { ...wipe.show, transition: { ...wipe.show.transition, delay: 0.1 + (i % 3) * 0.1 } },
          }}
        >
          <div className="bv2-parallax">
            <Cover p={p} />
          </div>
        </motion.div>
        <div className="bv2-card__body">
          <h3>{p.title}</h3>
          <p className="bv2-card__excerpt">{p.excerpt}</p>
          <div className="bv2-card__foot">
            <Meta p={p} />
            <span className="bv2-card__arrow" aria-hidden="true">
              <i className="bi bi-arrow-up-right" />
            </span>
          </div>
        </div>
      </Link>
    </motion.li>
  );
};

/**
 * "Read article" bubble that trails the cursor over card photos (mouse devices only).
 * Reuses the case studies page's .csv-bubble styles. GSAP quickTo moves it.
 */
const useCursorBubble = () => {
  const bubble = useRef(null);
  const mover = useRef(null);
  const ref = useCallback((el) => {
    bubble.current = el;
    mover.current = null;
    if (!el || !window.matchMedia(`${MOTION_OK} and (hover: hover)`).matches) return;
    mover.current = {
      x: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
    };
  }, []);
  const onMouseMove = (e) => {
    const m = mover.current;
    if (!m) return;
    const r = e.currentTarget.getBoundingClientRect();
    m.x(e.clientX - r.left);
    m.y(e.clientY - r.top);
    bubble.current.classList.toggle('is-on', !!e.target.closest('.bv2-card__media'));
  };
  const onMouseLeave = () => bubble.current?.classList.remove('is-on');
  return { ref, handlers: { onMouseMove, onMouseLeave } };
};

/** Every other post, with a search over titles and excerpts. */
const List = () => {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  // While searching, include the featured post too so nothing is hidden from search.
  const shown = useMemo(
    () => (query ? posts.filter((p) => `${p.title} ${p.excerpt}`.toLowerCase().includes(query)) : rest),
    [query]
  );
  const bubble = useCursorBubble();
  // Scroll-triggered reveals only for the first pass; after a search, cards re-entering
  // the grid can mount already in view, where a once-only observer may never fire.
  const searched = useRef(false);
  if (query) searched.current = true;

  // Search moves cards (and changes the page height): re-measure parallax triggers once settled.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <section className="bv2-list" aria-labelledby="bv2-list-title">
      <div className="container">
        <motion.div className="bv2-list__head" variants={stagger(0.1)} {...inView}>
          <SplitTitle id="bv2-list-title" lines={[['More'], ['reading', 'bold']]} />
          <motion.label className="bv2-search" variants={fadeUp}>
            <i className="bi bi-search" aria-hidden="true" />
            <span className="visually-hidden">Search articles</span>
            <input type="search" placeholder="Search articles" value={q} onChange={(e) => setQ(e.target.value)} />
          </motion.label>
        </motion.div>

        <p className="bv2-list__count" aria-live="polite">
          {query ? (
            <>
              <strong>{shown.length}</strong> {shown.length === 1 ? 'article' : 'articles'} matching “{q.trim()}”
            </>
          ) : (
            <>
              <strong>{shown.length}</strong> more articles
            </>
          )}
        </p>

        <div className="bv2-grid-wrap" {...bubble.handlers}>
          <motion.ul layout className="bv2-grid">
            <AnimatePresence mode="popLayout">
              {shown.map((p, i) => (
                <Card key={p.id} p={p} i={i} instant={searched.current} />
              ))}
            </AnimatePresence>
          </motion.ul>
          <span ref={bubble.ref} className="csv-bubble" aria-hidden="true">
            <span className="csv-bubble__dot">
              <svg className="csv-bubble__ring" viewBox="0 0 100 100">
                <defs>
                  <path id="bv2-ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                </defs>
                <text>
                  <textPath href="#bv2-ring" startOffset="0">
                    READ ARTICLE • READ ARTICLE • READ ARTICLE •
                  </textPath>
                </text>
              </svg>
              <span className="csv-bubble__arrow">
                <i className="bi bi-arrow-up-right" />
              </span>
            </span>
          </span>
        </div>

        <AnimatePresence>
          {query && !shown.length && (
            <motion.div
              className="bv2-empty"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <p>No articles match that search.</p>
              <button type="button" className="hv2-pill hv2-pill--outline" onClick={() => setQ('')}>
                Clear search
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

/**
 * Blog listing, in the home page's design system (.hv2 styles and helpers).
 * Page-specific styles are .bv2-* in pages/_blogs-v2.scss. Post pages are unchanged.
 */
const BlogsV2 = ({ className = '' }) => (
  <MotionConfig reducedMotion="user">
    <main className={`hv2 bv2 ${className}`}>
      <Hero />
      {featured && <Featured />}
      <List />
    </main>
  </MotionConfig>
);

export default BlogsV2;
