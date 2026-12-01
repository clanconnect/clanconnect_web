'use client';
import { useRef, useState } from 'react';
import { motion, MotionConfig, useScroll, useSpring } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitTitle } from '../HomeV2/Title';
import { CountUp } from '../HomeV2/Sections';
import { EASE, fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { stories, latest, years, outlets, totals, span, hero } from './content';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

const PARALLAX_OK = `${MOTION_OK} and (min-width: 768px)`;

/**
 * Story image. Most are hotlinked from the publications, so if one fails (or a story
 * has none) it falls back to a branded tile with the publication's name.
 */
const Thumb = ({ s, eager, px = 150 }) => {
  const [broken, setBroken] = useState(false);
  if (!s.image || broken) {
    return (
      <span className="nv2-thumb-fallback" aria-hidden="true">
        <i className="bi bi-newspaper" />
        <span>{s.source}</span>
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  // Local images go through the optimizer; remote press images come back unchanged.
  return (
    <img
      {...optimizedImg(s.image, px, { cover: px === 150 ? 150 : Math.round(px * 0.625) })}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  );
};

/** Publication names drifting sideways in two rows going opposite ways (CSS marquee). */
const Ticker = () => (
  <div className="nv2-ticker" aria-hidden="true">
    {[0, 1].map((row) => (
      <div key={row} className={`nv2-ticker__row${row ? ' nv2-ticker__row--rev' : ''}`}>
        {[0, 1].map((copy) => (
          <ul key={copy}>
            {(row ? [...outlets].reverse() : outlets).map((o) => (
              <li key={o}>
                <span>{o}</span>
                <i className="bi bi-asterisk" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    ))}
  </div>
);

const Hero = () => (
  <section className="nv2-hero">
    <div className="container">
      <motion.div className="nv2-hero__copy" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
        <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
          {hero.eyebrow}
        </motion.span>
        <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
        <motion.p className="nv2-hero__text" variants={fadeUp}>
          {hero.text}
        </motion.p>
        <motion.ul className="csv-totals" variants={stagger(0.1)}>
          {totals.map((t) => (
            <motion.li key={t.label} variants={fadeUp}>
              <CountUp {...t} className="csv-totals__value" />
              <span>{t.label}</span>
            </motion.li>
          ))}
          <motion.li variants={fadeUp}>
            <span className="csv-totals__value">{span}</span>
            <span>Coverage</span>
          </motion.li>
        </motion.ul>
      </motion.div>
    </div>
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 1.2, delay: 0.5 } }}>
      <Ticker />
    </motion.div>
  </section>
);

/** The newest story, large. The image tilts toward the pointer (mouse devices). */
const Featured = () => {
  const s = latest;
  const card = useRef(null);
  const media = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${PARALLAX_OK} and (hover: hover)`, () => {
      const el = media.current;
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      const move = (e) => {
        const r = card.current.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      };
      const reset = () => {
        rx(0);
        ry(0);
      };
      const c = card.current;
      c.addEventListener('mousemove', move);
      c.addEventListener('mouseleave', reset);
      return () => {
        c.removeEventListener('mousemove', move);
        c.removeEventListener('mouseleave', reset);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="container nv2-feature-wrap" aria-labelledby="nv2-feature-title">
      <motion.a
        ref={card}
        href={s.href}
        target="_blank"
        rel="noopener noreferrer"
        className="nv2-feature"
        variants={stagger(0.1, 0.1)}
        {...inView}
      >
        <div className="nv2-feature__stage">
          <motion.div
            ref={media}
            className="nv2-feature__media"
            variants={{ hidden: { opacity: 0, scale: 0.92, y: 30 }, show: { opacity: 1, scale: 1, y: 0, transition: { duration: 1, ease: EASE } } }}
          >
            <Thumb s={s} eager px={600} />
          </motion.div>
        </div>
        <div className="nv2-feature__copy">
          <motion.span className="nv2-feature__badge" variants={fadeUp}>
            <span className="bv2-feature__pulse" aria-hidden="true" /> Latest coverage
          </motion.span>
          <motion.p className="nv2-source" variants={fadeUp}>
            {s.source} <span aria-hidden="true">·</span> <time>{s.date}</time>
          </motion.p>
          <motion.h2 id="nv2-feature-title" variants={fadeUp}>
            {s.title}
          </motion.h2>
          <motion.span className="hv2-pill hv2-pill--white nv2-feature__cta" variants={fadeUp}>
            Read on {s.source}
            <i className="bi bi-arrow-up-right" aria-hidden="true" />
          </motion.span>
        </div>
      </motion.a>
    </section>
  );
};

/** One story on the timeline: its dot pops in, the card slides in from the side. */
const Story = ({ s, i }) => (
  <motion.li
    className={`nv2-story${i % 2 ? ' nv2-story--right' : ''}`}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.3 }}
  >
    <motion.span
      className="nv2-story__dot"
      aria-hidden="true"
      variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { type: 'spring', stiffness: 400, damping: 18 } } }}
    />
    <motion.a
      href={s.href}
      target="_blank"
      rel="noopener noreferrer"
      className="nv2-story__card"
      variants={{
        hidden: { opacity: 0, x: i % 2 ? 50 : -50 },
        show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: EASE, delay: 0.08 } },
      }}
    >
      <span className="nv2-story__media">
        <Thumb s={s} />
      </span>
      <span className="nv2-story__body">
        <span className="nv2-source">
          {s.source} <span aria-hidden="true">·</span> <time>{s.date}</time>
        </span>
        <span className="nv2-story__title">{s.title}</span>
        <span className="nv2-story__more">
          Read the story <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </span>
      </span>
    </motion.a>
  </motion.li>
);

/**
 * Timeline, newest year first. The centre line fills as you scroll through it; each
 * year label sticks to the top while its stories pass.
 */
const Timeline = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  let n = 0; // alternate sides across the whole timeline, not per year

  return (
    <section className="nv2-list" aria-labelledby="nv2-list-title">
      <div className="container">
        <motion.div className="bv2-list__head" variants={stagger(0.1)} {...inView}>
          <SplitTitle id="nv2-list-title" lines={[['Every'], ['story', 'bold']]} />
          <motion.p className="bv2-list__count" variants={fadeUp}>
            <strong>{stories.length}</strong> stories, newest first
          </motion.p>
        </motion.div>

        <div ref={ref} className="nv2-timeline">
          <span className="nv2-timeline__rail" aria-hidden="true">
            <motion.span className="nv2-timeline__fill" style={{ scaleY: fill }} />
          </span>
          {years.map((y) => (
            <motion.div key={y.year} className="nv2-year" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.05 }}>
              <motion.h3
                className="nv2-year__label"
                variants={{ hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } } }}
              >
                {y.year || 'Earlier'}
              </motion.h3>
              <ol className="nv2-year__list">
                {y.items.map((s) => (
                  <Story key={s.id} s={s} i={n++} />
                ))}
              </ol>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * In News page, in the home page's design system (.hv2 styles and helpers). Page styles
 * are .nv2-* in pages/_news-v2.scss; it borrows .csv-totals, .bv2-list__head and the
 * pulse dot from the case studies and blog pages.
 */
const NewsV2 = ({ className = '' }) => (
  <MotionConfig reducedMotion="user">
    <main className={`hv2 nv2 ${className}`}>
      <Hero />
      {latest && <Featured />}
      <Timeline />
    </main>
  </MotionConfig>
);

export default NewsV2;
