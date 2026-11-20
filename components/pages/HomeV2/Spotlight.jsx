'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { spotlight } from './content';
import { CountUp } from './Sections';
import { EASE, fadeUp, stagger, inView, MOTION_OK, pauseOffscreen, useIsomorphicLayoutEffect } from './motion';

gsap.registerPlugin(ScrollTrigger);

const AUTOPLAY_S = 5;
const ARC_R = 118;
const ARC_LEN = 2 * Math.PI * ARC_R;
const PLATFORM_ICON = { instagram: 'bi-instagram', youtube: 'bi-youtube', facebook: 'bi-facebook' };

// Metallic gradient shared by both chrome shapes.
const Chrome = () => (
  <defs>
    <linearGradient id="hv2-chrome" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.25" stopColor="#9aa3b2" />
      <stop offset="0.5" stopColor="#f5f7fa" />
      <stop offset="0.72" stopColor="#5f6878" />
      <stop offset="1" stopColor="#e6e9ee" />
    </linearGradient>
  </defs>
);

/**
 * Creator spotlight: one creator in a big ring, switchable from the cards below.
 * GSAP: the orange ring fills as an autoplay timer; chrome shapes spin and drift with scroll.
 * Framer Motion: count-up, avatar swap, reaction chip pop, sliding highlight between cards.
 */
const Spotlight = () => {
  const root = useRef(null);
  const arc = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inViewNow, setInViewNow] = useState(false);
  const reduce = useReducedMotion();
  const { creators } = spotlight;
  const current = creators[active];

  // Ambient GSAP motion + an in-view flag so autoplay only runs while visible.
  useIsomorphicLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 85%',
      end: 'bottom 15%',
      onToggle: (self) => setInViewNow(self.isActive),
    });

    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        pauseOffscreen(root.current, [
          gsap.to('.hv2-spot__chrome--squiggle', { rotation: 360, duration: 24, ease: 'none', repeat: -1, transformOrigin: '50% 50%' }),
          gsap.to('.hv2-spot__chrome--ring', { rotation: -360, duration: 18, ease: 'none', repeat: -1, transformOrigin: '50% 50%' }),
        ]);
        gsap.fromTo(
          '.hv2-spot__chrome-wrap--a',
          { y: 40 },
          { y: -40, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } }
        );
        gsap.fromTo(
          '.hv2-spot__chrome-wrap--b',
          { y: -30 },
          { y: 50, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } }
        );
      },
      root
    );
    return () => {
      st.kill();
      mm.revert();
    };
  }, []);

  // GSAP: the orange arc is the autoplay timer. When it completes, the next creator comes up.
  // One tween per creator; pausing (hover / off-screen) keeps its progress.
  const timer = useRef(null);
  const running = !paused && inViewNow;
  const runningRef = useRef(running);
  runningRef.current = running;

  useEffect(() => {
    const el = arc.current;
    if (!el) return undefined;
    if (reduce) {
      gsap.set(el, { strokeDashoffset: ARC_LEN * 0.62 }); // static accent arc
      return undefined;
    }
    timer.current = gsap.fromTo(
      el,
      { strokeDashoffset: ARC_LEN },
      {
        strokeDashoffset: 0,
        duration: AUTOPLAY_S,
        ease: 'none',
        paused: !runningRef.current,
        onComplete: () => setActive((i) => (i + 1) % creators.length),
      }
    );
    return () => timer.current?.kill();
  }, [active, reduce, creators.length]);

  useEffect(() => {
    if (!timer.current) return;
    if (running) timer.current.play();
    else timer.current.pause();
  }, [running]);

  return (
    <section
      ref={root}
      className="hv2-spot container"
      aria-label="Creator spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div className="hv2-spot__card" variants={fadeUp} {...inView}>
        {/* Left: stat */}
        <div className="hv2-spot__stat">
          <div className="hv2-spot__stat-row">
            <CountUp {...spotlight.stat} className="hv2-spot__number" />
            <p>{spotlight.blurb}</p>
          </div>
          <span className="hv2-spot__chip">{spotlight.statLabel}</span>
        </div>

        {/* Centre: the spotlight ring */}
        <div className="hv2-spot__hero">
          {/* <div className="hv2-spot__chrome-wrap hv2-spot__chrome-wrap--a" aria-hidden="true">
            <svg className="hv2-spot__chrome hv2-spot__chrome--squiggle" viewBox="0 0 120 120">
              <Chrome />
              <path
                d="M20 70 C 20 30, 50 20, 60 50 S 95 85, 100 45"
                fill="none"
                stroke="url(#hv2-chrome)"
                strokeWidth="18"
                strokeLinecap="round"
              />
            </svg>
          </div> */}
          <div className="hv2-spot__chrome-wrap hv2-spot__chrome-wrap--b" aria-hidden="true">
            <svg className="hv2-spot__chrome hv2-spot__chrome--ring" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="32" fill="none" stroke="url(#hv2-chrome)" strokeWidth="16" />
            </svg>
          </div>

          <svg className="hv2-spot__ring" viewBox="0 0 260 260" aria-hidden="true">
            <circle cx="130" cy="130" r={ARC_R} className="hv2-spot__ring-track" />
            <circle
              ref={arc}
              cx="130"
              cy="130"
              r={ARC_R}
              className="hv2-spot__ring-arc"
              strokeDasharray={ARC_LEN}
              strokeDashoffset={ARC_LEN}
            />
          </svg>

          <div className="hv2-spot__avatar">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={current.key}
                src={current.avatar}
                alt={current.name}
                initial={{ opacity: 0, scale: 1.15, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, transition: { duration: 0.6, ease: EASE } }}
                exit={{ opacity: 0, scale: 0.9, rotate: 6, transition: { duration: 0.35 } }}
              />
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.span
              key={current.key}
              className="hv2-spot__reaction"
              initial={{ opacity: 0, scale: 0.4, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 420, damping: 16, delay: 0.25 } }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
              aria-hidden="true"
            >
              <i className="bi bi-heart-fill" /> {spotlight.reactions[active % spotlight.reactions.length]}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Right: platforms */}
        <div className="hv2-spot__reach">
          <motion.ul className="hv2-spot__platforms" variants={stagger(0.1, 0.3)} {...inView}>
            {spotlight.platforms.map((p) => (
              <motion.li
                key={p.icon}
                variants={{
                  hidden: { opacity: 0, scale: 0.5, rotate: -12 },
                  show: { opacity: 1, scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 300, damping: 15 } },
                }}
              >
                <i className={`bi ${p.icon}`} role="img" aria-label={p.label} />
              </motion.li>
            ))}
          </motion.ul>
          <span className="hv2-spot__chip">{spotlight.reachLabel}</span>
        </div>
      </motion.div>

      {/* Creator picker. The dark outline is a shared layout element that slides between cards. */}
      <motion.div className="hv2-spot__creators" role="tablist" aria-label="Featured creators" variants={stagger(0.1)} {...inView}>
        {creators.map((c, i) => (
          <motion.button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`hv2-spot__creator${i === active ? ' is-active' : ''}`}
            onClick={() => setActive(i)}
            variants={fadeUp}
          >
            {i === active && (
              <motion.span
                layoutId="hv2-spot-highlight"
                className="hv2-spot__highlight"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.avatar} alt="" loading="lazy" />
            <span className="hv2-spot__who">
              <strong>{c.name}</strong>
              <small>
                <i className="bi bi-person-fill" aria-hidden="true" /> @{c.handle}
              </small>
            </span>
            <span className="hv2-spot__platform" aria-label={c.platform}>
              <i className={`bi ${PLATFORM_ICON[c.platform]}`} aria-hidden="true" />
            </span>
          </motion.button>
        ))}
      </motion.div>
    </section>
  );
};

export default Spotlight;
