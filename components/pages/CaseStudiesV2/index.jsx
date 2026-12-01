'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/router';
import { SplitTitle, PillLink } from '../HomeV2/Title';
import { CountUp } from '../HomeV2/Sections';
import { EASE, fadeUp, stagger, inView, MOTION_OK, pauseOffscreen, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { cases, totals, categories, featured, wallColumns, hero } from './content';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

/** Image that moves on to the next photo if a file is missing (a few listed photos aren't in the repo). */
/** `px` / `cover`: widest it is shown and its box height (object-fit: cover), for the image optimizer. */
const Photo = ({ photos, i = 0, className, alt = '', px = 440, cover = 640 }) => {
  const [n, setN] = useState(i);
  if (n >= photos.length) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      {...optimizedImg(photos[n], px, { cover })}
      alt={alt}
      loading="lazy"
      draggable="false"
      onError={() => setN(n + 1)}
    />
  );
};

/**
 * Hero: copy and count-ups on the left; on the right a wall of campaign photos in three
 * columns drifting up and down at different speeds (GSAP loops, paused off-screen).
 */
const Hero = () => {
  const wallRef = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const loops = gsap.utils.toArray('.csv-wall__col').map((col, i) =>
          // Each column holds its photos twice, so moving by half its height loops seamlessly.
          gsap.fromTo(col, { yPercent: i % 2 ? -50 : 0 }, { yPercent: i % 2 ? 0 : -50, duration: 46 + i * 10, ease: 'none', repeat: -1 })
        );
        pauseOffscreen(wallRef.current, loops);
      },
      wallRef
    );
    return () => mm.revert();
  }, []);

  return (
    <section className="csv-hero">
      <div className="container csv-hero__grid">
        <motion.div className="csv-hero__copy" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
          <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
            {hero.eyebrow}
          </motion.span>
          <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
          <motion.p className="csv-hero__text" variants={fadeUp}>
            {hero.text}
          </motion.p>
          <motion.ul className="csv-totals" variants={stagger(0.1)}>
            {totals.map((t) => (
              <motion.li key={t.label} variants={fadeUp}>
                <CountUp {...t} className="csv-totals__value" />
                <span>{t.label}</span>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>

        <div ref={wallRef} className="csv-wall" aria-hidden="true">
          {wallColumns.map((col, i) => (
            <div key={i} className="csv-wall__track">
              <div className="csv-wall__col">
                {[...col, ...col].map((p, j) => (
                  <div key={j} className="csv-wall__tile">
                    <Photo photos={[p.src]} px={200} cover={250} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Metrics = ({ c, big }) => (
  <dl className={`csv-metrics${big ? ' csv-metrics--big' : ''}`}>
    {c.views && (
      <div>
        <dt>Views</dt>
        <dd>{c.views}</dd>
      </div>
    )}
    {c.er && (
      <div>
        <dt>Engagement</dt>
        <dd>{c.er}</dd>
      </div>
    )}
    {c.cpv && (
      <div>
        <dt>Cost per view</dt>
        <dd>₹{c.cpv}</dd>
      </div>
    )}
    {c.creators && (
      <div>
        <dt>Creators</dt>
        <dd>{c.creators}</dd>
      </div>
    )}
  </dl>
);

/** Feature: the most-viewed campaign. Its photos fan out as it scrolls in, and spread further on hover. */
const Featured = () => {
  const c = featured;
  const fan = c.photos.slice(0, 3);
  return (
    <section className="container csv-feature-wrap" aria-labelledby="csv-feature-title">
      <motion.article className="csv-feature" initial="hidden" whileInView="show" whileHover="hover" viewport={{ once: true, amount: 0.35 }}>
        <motion.div className="csv-feature__copy" variants={stagger(0.1)}>
          <motion.span className="csv-feature__badge" variants={fadeUp}>
            <i className="bi bi-fire" aria-hidden="true" /> Most viewed campaign
          </motion.span>
          <motion.h2 id="csv-feature-title" variants={fadeUp}>
            {c.headline || c.brand}
          </motion.h2>
          <motion.p className="csv-feature__brand" variants={fadeUp}>
            {c.brand} · {c.category}
          </motion.p>
          <motion.div variants={fadeUp}>
            <Metrics c={c} big />
          </motion.div>
          <motion.div variants={fadeUp}>
            <PillLink to={c.href} variant="white">
              Read the case study
            </PillLink>
          </motion.div>
        </motion.div>

        <div className="csv-feature__fan" aria-hidden="true">
          {fan.map((src, i) => {
            const side = i - (fan.length - 1) / 2; // -1, 0, 1
            return (
              <motion.div
                key={src}
                className="csv-feature__card"
                style={{ zIndex: i === 1 ? 3 : 1 }}
                variants={{
                  hidden: { rotate: 0, x: 0, y: 60, opacity: 0 },
                  show: { rotate: side * 9, x: `${side * 42}%`, y: Math.abs(side) * 18, opacity: 1, transition: { duration: 1, ease: EASE, delay: 0.2 + i * 0.08 } },
                  hover: { rotate: side * 13, x: `${side * 58}%`, y: Math.abs(side) * 24 - 8, transition: { duration: 0.6, ease: EASE } },
                }}
              >
                <Photo photos={c.photos} i={i} px={260} cover={340} />
              </motion.div>
            );
          })}
        </div>
      </motion.article>
    </section>
  );
};

/** One campaign card. Hovering swaps to the second photo; the cursor bubble is handled by the grid. */
// Parallax: desktop/tablet only, and never under reduced motion.
const PARALLAX_OK = `${MOTION_OK} and (min-width: 768px)`;

/**
 * Card photo parallax (GSAP ScrollTrigger, scrubbed): the photo layer is taller than its
 * frame and moves a little slower than the page, so each card reads like a window.
 * It moves a wrapper, so the hover zoom on the image itself is unaffected.
 */
const useCardParallax = () => {
  const media = useRef(null);
  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(PARALLAX_OK, () => {
      gsap.fromTo(
        media.current.querySelector('.csv-card__parallax'),
        { yPercent: -7 },
        { yPercent: 7, ease: 'none', scrollTrigger: { trigger: media.current, start: 'top bottom', end: 'bottom top', scrub: true } }
      );
    });
    return () => mm.revert();
  }, []);
  return media;
};

const Card = ({ c }) => {
  const media = useCardParallax();
  return (
  <motion.li
    layout
    className="csv-card"
    initial={{ opacity: 0, y: 40, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } }}
    exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
    transition={{ layout: { duration: 0.6, ease: EASE } }}
  >
    <Link to={c.href} className="csv-card__link">
      <div ref={media} className="csv-card__media">
        <div className="csv-card__parallax">
          <Photo photos={c.photos} className="csv-card__img" alt={`${c.brand} campaign`} />
          {c.photos[1] && <Photo photos={c.photos} i={1} className="csv-card__img csv-card__img--alt" />}
        </div>
        {c.logo && (
          <span className="csv-card__logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(c.logo.src, 140, { srcSet: c.logo.srcSet })} alt="" loading="lazy" />
          </span>
        )}
        {c.views && <span className="csv-card__views">{c.views} views</span>}
      </div>
      <div className="csv-card__body">
        {c.category && <span className="csv-card__cat">{c.category}</span>}
        <h3>{c.brand}</h3>
        {c.headline && <p className="csv-card__headline">{c.headline}</p>}
        <Metrics c={{ ...c, views: null }} />
      </div>
    </Link>
  </motion.li>
  );
};

/**
 * Filterable grid. Framer Motion: the chip highlight slides between filters (layoutId),
 * cards re-flow with layout animations and enter/leave with AnimatePresence.
 * GSAP quickTo: a "View" bubble follows the cursor over the cards (mouse devices only).
 */
const Grid = () => {
  const [cat, setCat] = useState('All');
  const shown = useMemo(() => (cat === 'All' ? cases : cases.filter((c) => c.category === cat)), [cat]);

  // Filtering moves cards (and shortens the page), so re-measure the parallax triggers
  // once the layout animation has settled.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => clearTimeout(t);
  }, [cat]);

  const bubble = useRef(null);
  const mover = useRef(null);
  const onBubbleMount = useCallback((el) => {
    bubble.current = el;
    mover.current = null;
    if (!el || !window.matchMedia(`${MOTION_OK} and (hover: hover)`).matches) return;
    mover.current = {
      x: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
    };
  }, []);
  const onMove = (e) => {
    const m = mover.current;
    if (!m) return;
    const r = e.currentTarget.getBoundingClientRect();
    m.x(e.clientX - r.left);
    m.y(e.clientY - r.top);
    const overCard = !!e.target.closest('.csv-card__media');
    bubble.current.classList.toggle('is-on', overCard);
  };
  const onLeave = () => bubble.current?.classList.remove('is-on');

  return (
    <section className="csv-list" aria-labelledby="csv-list-title">
      <div className="container">
        <motion.div className="csv-list__head" variants={stagger(0.1)} {...inView}>
          <SplitTitle id="csv-list-title" lines={[['Every'], ['campaign', 'bold']]} />
          <motion.p className="csv-list__count" variants={fadeUp} aria-live="polite">
            Showing <strong>{shown.length}</strong> {shown.length === 1 ? 'campaign' : 'campaigns'}
            {cat !== 'All' && <> in {cat}</>}
          </motion.p>
        </motion.div>

        <div className="csv-filters" role="toolbar" aria-label="Filter by category">
          <LayoutGroup id="csv-filters">
            {categories.map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={cat === c.key}
                className={cat === c.key ? 'is-active' : undefined}
                onClick={(e) => {
                  setCat(c.key);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }}
              >
                {cat === c.key && <motion.span layoutId="csv-chip" className="csv-filters__pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                <span className="csv-filters__label">{c.key}</span>
                <span className="csv-filters__count">{c.count}</span>
              </button>
            ))}
          </LayoutGroup>
        </div>

        <div className="csv-grid-wrap" onMouseMove={onMove} onMouseLeave={onLeave}>
          <motion.ul layout className="csv-grid">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((c) => (
                <Card key={c.id} c={c} />
              ))}
            </AnimatePresence>
          </motion.ul>
          {/* GSAP moves the outer span; CSS grows the inner dot (GSAP would take over its scale). */}
          <span ref={onBubbleMount} className="csv-bubble" aria-hidden="true">
            <span className="csv-bubble__dot">
              {/* Rotating ring of text around the arrow. */}
              <svg className="csv-bubble__ring" viewBox="0 0 100 100">
                <defs>
                  <path id="csv-ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                </defs>
                <text>
                  <textPath href="#csv-ring" startOffset="0">
                    VIEW CASE STUDY • VIEW CASE STUDY •
                  </textPath>
                </text>
              </svg>
              <span className="csv-bubble__arrow">
                <i className="bi bi-arrow-up-right" />
              </span>
            </span>
          </span>
        </div>
      </div>
    </section>
  );
};

/**
 * Case studies listing, in the home page's design system (.hv2 styles and helpers).
 * Page-specific styles are .csv-* in pages/_case-studies-v2.scss. No closing CTA band:
 * the footer's "Have questions about our platform?" card covers it.
 */
const CaseStudiesV2 = ({ className = '' }) => (
  <MotionConfig reducedMotion="user">
    <main className={`hv2 csv ${className}`}>
      <Hero />
      {featured && <Featured />}
      <Grid />
    </main>
  </MotionConfig>
);

export default CaseStudiesV2;
