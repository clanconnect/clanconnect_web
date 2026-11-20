'use client';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitTitle } from '../HomeV2/Title';
import { fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { values } from './content';

gsap.registerPlugin(ScrollTrigger);

/**
 * Values as a horizontal ride. Desktop: GSAP pins the section and scrolling moves the
 * cards sideways, with a progress bar and each card lifting as it reaches the centre.
 * Phones/tablets and reduced motion: a plain vertical stack that fades up.
 */
const Values = () => {
  const root = useRef(null);
  const track = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      `${MOTION_OK} and (min-width: 992px)`,
      () => {
        const el = track.current;
        const distance = () => el.scrollWidth - el.parentElement.clientWidth;
        const ride = gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.fromTo('.abv-values__bar span', { scaleX: 0 }, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true },
        });
        // Each card tilts flat and brightens as it slides into the middle of the screen.
        gsap.utils.toArray('.abv-value').forEach((card) => {
          gsap.fromTo(card, { rotateY: -14, opacity: 0.45 }, {
            rotateY: 0,
            opacity: 1,
            ease: 'power1.out',
            scrollTrigger: { trigger: card, containerAnimation: ride, start: 'left 100%', end: 'left 70%', scrub: true },
          });
        });
      },
      root
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="abv-values" aria-labelledby="abv-values-title">
      <div className="container abv-values__head">
        <span className="hv2-eyebrow">{values.eyebrow}</span>
        <SplitTitle id="abv-values-title" size="md" lines={values.title} />
        <div className="abv-values__bar" aria-hidden="true">
          <span />
        </div>
      </div>
      <div className="abv-values__viewport">
        <motion.ol ref={track} className="abv-values__track" variants={stagger(0.1)} {...inView} viewport={{ once: true, amount: 'some' }}>
          {values.items.map((v, i) => (
            <motion.li key={v.key} className="abv-value" variants={fadeUp}>
              <span className="abv-value__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="abv-value__icon" aria-hidden="true">
                <i className={`bi ${v.icon}`} />
              </span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
};

export default Values;
