'use client';
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitTitle } from '../HomeV2/Title';
import { EASE, fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from '../HomeV2/motion';

gsap.registerPlugin(ScrollTrigger);
import { founders, teamGroups, award } from './content';
import { optimizedImg } from '@/components/ui/Img';

/**
 * Founder card. Framer Motion: the card wipes in from the bottom. GSAP quickTo: the
 * card leans toward the cursor on mouse devices. CSS: the gradient ring spins slowly.
 */
const FounderCard = ({ f, i }) => {
  const tilt = useRef(null);
  const onMount = useCallback((el) => {
    tilt.current = null;
    if (!el || !window.matchMedia(`${MOTION_OK} and (hover: hover)`).matches) return;
    tilt.current = {
      rx: gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' }),
      ry: gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' }),
    };
  }, []);
  const onMove = (e) => {
    if (!tilt.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    tilt.current.ry(((e.clientX - r.left) / r.width - 0.5) * 8);
    tilt.current.rx(((e.clientY - r.top) / r.height - 0.5) * -8);
  };
  const onLeave = () => {
    tilt.current?.rx(0);
    tilt.current?.ry(0);
  };

  return (
    <motion.article
      className="abv-founder"
      // Driven by the grid's variants: a target that starts fully clipped never counts as
      // "in view" for the browser, so the card can't trigger its own reveal.
      variants={{
        hidden: { clipPath: 'inset(100% 0% 0% 0% round 32px)', y: 40 },
        show: { clipPath: 'inset(0% 0% 0% 0% round 32px)', y: 0, transition: { duration: 1, ease: EASE, delay: i * 0.15 } },
      }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div ref={onMount} className="abv-founder__inner">
        <div className="abv-founder__photo">
          <span className="abv-founder__ring" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...optimizedImg(f.src, 180, { cover: 180 })} alt={`${f.name}, ${f.role}`} loading="lazy" />
        </div>
        <div className="abv-founder__text">
          <span className="abv-founder__role">{f.role}</span>
          <h3>{f.name}</h3>
          <p>{f.bio}</p>
        </div>
      </div>
    </motion.article>
  );
};

/**
 * Founders. Parallax (GSAP ScrollTrigger, scrubbed; desktop/tablet only): within each card
 * the photo drifts up faster than the text as the section scrolls past, for a little depth.
 */
export const Founders = () => {
  const root = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      `${MOTION_OK} and (min-width: 768px)`,
      () => {
        const scroll = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true };
        gsap.fromTo('.abv-founder__photo', { y: 30 }, { y: -30, ease: 'none', scrollTrigger: scroll });
        gsap.fromTo('.abv-founder__text', { y: 10 }, { y: -10, ease: 'none', scrollTrigger: { ...scroll } });
      },
      root
    );
    return () => mm.revert();
  }, []);

  return (
  <section ref={root} className="abv-founders container" aria-labelledby="abv-founders-title">
    <motion.div className="abv-section-head" variants={stagger(0.1)} {...inView}>
      <motion.span className="hv2-eyebrow" variants={fadeUp}>
        Founders
      </motion.span>
      <SplitTitle id="abv-founders-title" lines={[['The people who'], ['started the Clan', 'bold']]} />
    </motion.div>
    <motion.div className="abv-founders__grid" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }}>
      {founders.map((f, i) => (
        <FounderCard key={f.key} f={f} i={i} />
      ))}
    </motion.div>
  </section>
  );
};

/** Team grid with a Framer Motion switch between groups; cards re-stagger on every switch. */
export const Team = () => {
  const [g, setG] = useState(0);
  const group = teamGroups[g];

  const onKeyDown = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = (g + d + teamGroups.length) % teamGroups.length;
    setG(next);
    e.currentTarget.querySelectorAll('button')[next]?.focus();
  };

  return (
    <section id="about-team" className="abv-team" aria-labelledby="abv-team-title">
      <div className="container">
        <motion.div className="abv-team__head" variants={stagger(0.1)} {...inView}>
          <div>
            <motion.span className="hv2-eyebrow" variants={fadeUp}>
              The team
            </motion.span>
            <SplitTitle id="abv-team-title" lines={[['Meet'], ['the Clan', 'bold']]} />
          </div>
          <motion.div className="hv2-switch" role="tablist" aria-label="Team" variants={fadeUp} onKeyDown={onKeyDown}>
            {teamGroups.map((t, i) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`abv-team-tab-${t.key}`}
                aria-selected={i === g}
                aria-controls="abv-team-grid"
                tabIndex={i === g ? 0 : -1}
                className={i === g ? 'is-active' : undefined}
                onClick={() => setG(i)}
              >
                {i === g && <motion.span layoutId="abv-team-switch" className="hv2-switch__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="hv2-switch__label">{t.label}</span>
              </button>
            ))}
          </motion.div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.ul
            key={group.key}
            id="abv-team-grid"
            role="tabpanel"
            aria-labelledby={`abv-team-tab-${group.key}`}
            className="abv-team__grid"
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
            variants={stagger(0.05)}
          >
            {group.members.map((m) => (
              <motion.li
                key={m.key}
                className="abv-member"
                variants={{
                  hidden: { opacity: 0, y: 28, scale: 0.96 },
                  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } },
                }}
              >
                <div className="abv-member__photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(m.src, 240, { cover: 240 })} alt="" loading="lazy" />
                </div>
                <strong>{m.name}</strong>
                <span>{m.role}</span>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </section>
  );
};

/** Frost & Sullivan award: a light sheen sweeps across the card (CSS), the card rises in (Framer). */
export const Award = () => (
  <section className="container abv-award-wrap">
    <motion.div className="abv-award" variants={stagger(0.1)} {...inView}>
      <motion.span className="abv-award__logo" variants={fadeUp}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(award.logo, 190)} alt={award.by} loading="lazy" />
      </motion.span>
      <motion.div variants={fadeUp}>
        <span className="hv2-eyebrow">Recognition</span>
        <h2>{award.title}</h2>
        <p>{award.text}</p>
      </motion.div>
      <motion.i className="bi bi-trophy abv-award__trophy" aria-hidden="true" variants={fadeUp} />
    </motion.div>
  </section>
);
