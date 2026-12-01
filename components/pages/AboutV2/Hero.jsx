'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { SplitTitle, PillLink } from '../HomeV2/Title';
import { EASE, fadeUp, stagger, MOTION_OK, pauseOffscreen, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { hero, orbit } from './content';
import { optimizedImg } from '@/components/ui/Img';

/** "Influencer marketing that's ___": the last word flips through the list (Framer Motion). */
const WordFlip = () => {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % hero.words.length), 2400);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <motion.p className="abv-hero__flip" variants={fadeUp}>
      {hero.lead}{' '}
      <span className="abv-hero__flip-slot">
        {/* Screen readers get the full list once instead of a changing word. */}
        <span className="visually-hidden">{hero.words.join(', ')}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={hero.words[i]}
            className="abv-hero__flip-word"
            aria-hidden="true"
            // The slot clips the word, so a slide (no fade) is enough to swap it.
            initial={{ y: '110%', rotateX: -60 }}
            animate={{ y: '0%', rotateX: 0, transition: { duration: 0.55, ease: EASE } }}
            exit={{ y: '-110%', rotateX: 60, transition: { duration: 0.35, ease: EASE } }}
          >
            {hero.words[i]}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.p>
  );
};

/**
 * The Clan orbit: every team member on three rings around the ClanConnect mark,
 * founders on the inner ring. GSAP turns each ring and counter-turns its faces so
 * they stay upright; loops pause off-screen and stop under reduced motion.
 */
const ClanOrbit = () => {
  const root = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const q = gsap.utils.selector(root);
    // Faces start counter-rotated by their own angle so they read upright.
    q('.abv-orbit__face').forEach((el) => gsap.set(el, { rotation: -Number(el.dataset.angle) }));

    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const loops = [];
        q('.abv-orbit__ring').forEach((ring) => {
          const dir = ring.dataset.reverse ? -1 : 1;
          const duration = Number(ring.dataset.duration);
          loops.push(gsap.to(ring, { rotation: 360 * dir, duration, ease: 'none', repeat: -1 }));
          loops.push(gsap.to(ring.querySelectorAll('.abv-orbit__face'), { rotation: `-=${360 * dir}`, duration, ease: 'none', repeat: -1 }));
        });
        loops.push(gsap.to(q('.abv-orbit__pulse'), { scale: 1.9, opacity: 0, duration: 2.6, ease: 'power1.out', repeat: -1, stagger: 1.3 }));

        // Rings fan out from the centre on load.
        gsap.from(q('.abv-orbit__ring'), { scale: 0.4, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, delay: 0.3 });
        pauseOffscreen(root.current, loops);
      },
      root
    );
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="abv-orbit" aria-hidden="true">
      {orbit.rings.map((ring) => (
        <div
          key={ring.key}
          className={`abv-orbit__ring abv-orbit__ring--${ring.key}`}
          data-duration={ring.duration}
          data-reverse={ring.reverse || undefined}
        >
          {ring.faces.map((src, i) => {
            // Offset each ring so faces don't line up across rings.
            const angle = (360 / ring.faces.length) * i + (ring.key === 'middle' ? 30 : ring.key === 'outer' ? 12 : 0);
            return (
              <span key={src} className="abv-orbit__slot" style={{ transform: `rotate(${angle}deg)` }}>
                <span className="abv-orbit__face" data-angle={angle}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(src, 80)} alt="" loading="eager" draggable="false" />
                </span>
              </span>
            );
          })}
        </div>
      ))}
      <div className="abv-orbit__core">
        <span className="abv-orbit__pulse" />
        <span className="abv-orbit__pulse" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(orbit.mark, 60)} alt="" />
      </div>
    </div>
  );
};

const Hero = () => (
  <section className="abv-hero">
    <div className="container abv-hero__grid">
      <motion.div className="abv-hero__copy" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
        <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
          {hero.eyebrow}
        </motion.span>
        <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
        <WordFlip />
        <motion.p className="abv-hero__text" variants={fadeUp}>
          {hero.text}
        </motion.p>
        <motion.div className="abv-hero__actions" variants={fadeUp}>
          {hero.ctas.map((c) => (
            <PillLink key={c.label} to={c.to} variant={c.variant} target={c.target}>
              {c.label}
            </PillLink>
          ))}
        </motion.div>
      </motion.div>
      <ClanOrbit />
    </div>
  </section>
);

export default Hero;
