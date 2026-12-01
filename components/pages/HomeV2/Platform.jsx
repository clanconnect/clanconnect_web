'use client';
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { platform } from './content';
import { SplitTitle, PillLink } from './Title';
import { EASE, fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from './motion';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

/**
 * Brand workflow (Discover → Engage → Execute → Analyse) as expanding panels.
 * The open panel shows the app on a laptop mockup; the others collapse to labelled strips.
 * Panels only change when the visitor picks one (no autoplay): hover on desktop, tap on touch
 * screens (no hover there), arrow keys for keyboards.
 * Framer Motion: panel widths, content swaps.
 * GSAP: panels rise in on scroll; the laptop tilts toward the cursor.
 */
const Platform = ({ only }) => {
  const root = useRef(null);
  // `only` locks the section to one audience's track and hides the switch.
  const [trackIndex, setTrackIndex] = useState(() => Math.max(0, platform.tracks.findIndex((t) => t.key === only)));
  const [active, setActive] = useState(0);
  const track = platform.tracks[trackIndex];
  const steps = track.steps;

  const pickTrack = (i) => {
    setTrackIndex(i);
    setActive(0);
  };

  // Phones stack the panels as an accordion: opening a lower row collapses the one
  // above it and the page jumps, so bring the newly opened row back to the top.
  const open = useCallback((i) => {
    setActive(i);
    if (!window.matchMedia('(max-width: 991px)').matches) return;
    setTimeout(() => {
      const el = root.current?.querySelector(`#hv2-plat-tab-${i}`)?.closest('.hv2-plat__panel');
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const offset = 90; // clear the sticky header
      if (top < offset || top > window.innerHeight * 0.6) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: window.scrollY + top - offset, behavior: reduce ? 'auto' : 'smooth' });
      }
    }, 200);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        gsap.from('.hv2-plat__panel', {
          y: 90,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: { trigger: '.hv2-plat__panels', start: 'top 80%', once: true },
        });
      },
      root
    );
    return () => mm.revert();
  }, []);

  // GSAP quickTo: the app screen leans toward the cursor (desktop, motion allowed).
  const tilt = useRef(null);
  const onShotMount = useCallback((el) => {
    tilt.current = null;
    if (!el || !window.matchMedia(`${MOTION_OK} and (hover: hover)`).matches) return;
    tilt.current = {
      el,
      rx: gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' }),
      ry: gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' }),
    };
  }, []);
  const onMove = (e) => {
    const t = tilt.current;
    if (!t) return;
    const r = e.currentTarget.getBoundingClientRect();
    t.ry(((e.clientX - r.left) / r.width - 0.5) * 10);
    t.rx(((e.clientY - r.top) / r.height - 0.5) * -8);
  };
  const onLeave = () => {
    tilt.current?.rx(0);
    tilt.current?.ry(0);
  };

  const onKeyDown = (e) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + steps.length) % steps.length;
    open(next);
    root.current?.querySelector(`#hv2-plat-tab-${next}`)?.focus();
  };

  return (
    <section
      ref={root}
      className="hv2-plat container"
      aria-labelledby="hv2-plat-title"
    >
      <motion.div className="hv2-plat__head" variants={stagger(0.1)} {...inView}>
        {/* Framer Motion: the switch pill slides between options via layoutId. */}
        {!only && (
        <motion.div className="hv2-switch" role="radiogroup" aria-label="Show the platform for" variants={fadeUp}>
          {platform.tracks.map((t, i) => (
            <button
              key={t.key}
              type="button"
              role="radio"
              aria-checked={i === trackIndex}
              className={i === trackIndex ? 'is-active' : undefined}
              onClick={() => pickTrack(i)}
            >
              {i === trackIndex && (
                <motion.span layoutId="hv2-plat-switch" className="hv2-switch__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
              )}
              <span className="hv2-switch__label">{t.label}</span>
            </button>
          ))}
        </motion.div>
        )}
        <SplitTitle key={track.key} id="hv2-plat-title" lines={only ? track.soloTitle : track.title} />
        <AnimatePresence mode="wait">
          <motion.p
            key={track.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            {track.text}
          </motion.p>
        </AnimatePresence>
      </motion.div>

      <div
        key={track.key}
        className={`hv2-plat__panels hv2-plat__panels--${track.device}`}
        role="tablist"
        aria-label={`${track.label} workflow`}
        onKeyDown={onKeyDown}
      >
        {steps.map((step, i) => {
          const isOpen = i === active;
          return (
            <motion.div
              key={step.key}
              className={`hv2-plat__panel${isOpen ? ' is-open' : ''}`}
              animate={{ flexGrow: isOpen ? 5.2 : 1 }}
              transition={{ duration: 0.7, ease: EASE }}
              onMouseEnter={() => window.matchMedia('(hover: hover)').matches && open(i)}
            >
              <button
                id={`hv2-plat-tab-${i}`}
                type="button"
                role="tab"
                className="hv2-plat__tab"
                aria-selected={isOpen}
                aria-controls={`hv2-plat-pane-${i}`}
                tabIndex={isOpen ? 0 : -1}
                onClick={() => open(i)}
              >
                <span className="hv2-plat__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="hv2-plat__label">{step.title}</span>
                <i className={`bi ${step.icon} hv2-plat__icon`} aria-hidden="true" />
                {/* Touch screens: the chevron shows each row can be tapped open. */}
                <i className="bi bi-chevron-down hv2-plat__chev" aria-hidden="true" />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`hv2-plat-pane-${i}`}
                    role="tabpanel"
                    aria-labelledby={`hv2-plat-tab-${i}`}
                    className="hv2-plat__body"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.4, delay: 0.25 } }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  >
                    <motion.div
                      className="hv2-plat__copy"
                      initial={{ y: 16 }}
                      animate={{ y: 0, transition: { duration: 0.6, ease: EASE, delay: 0.3 } }}
                    >
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                      <div className="hv2-plat__ctas">
                        {track.ctas.map((c) => (
                          <PillLink key={c.label} to={c.to} target="_blank" variant="white">
                            {c.label}
                          </PillLink>
                        ))}
                      </div>
                    </motion.div>

                    <div className="hv2-plat__stage" onMouseMove={onMove} onMouseLeave={onLeave}>
                      {/* Framer owns the rise-in on the outer element, GSAP owns the tilt on the inner one. */}
                      <motion.div
                        className="hv2-plat__shot-rise"
                        initial={{ y: 40, opacity: 0 }}
                        animate={{ y: 0, opacity: 1, transition: { duration: 0.8, ease: EASE, delay: 0.35 } }}
                      >
                        <div ref={onShotMount} className="hv2-plat__shot">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img {...optimizedImg(step.image, 420)} alt={step.imageAlt} loading="lazy" />
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default Platform;
