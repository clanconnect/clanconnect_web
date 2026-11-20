'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_OK, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { mission } from './content';

gsap.registerPlugin(ScrollTrigger);

const words = (text, cls) =>
  text.split(' ').map((w, i) => (
    <span key={`${cls}-${i}`} className={`abv-mission__w ${cls}`}>
      {w}{' '}
    </span>
  ));

/**
 * Mission statement that "reads itself": GSAP scrubs each word from faint to full ink
 * as the paragraph moves up the screen. Under reduced motion the text is simply shown.
 */
const Mission = () => {
  const root = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        gsap.fromTo(
          '.abv-mission__w',
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.05,
            scrollTrigger: { trigger: '.abv-mission__text', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
          }
        );
      },
      root
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="abv-mission" aria-labelledby="abv-mission-title">
      <div className="container">
        <span id="abv-mission-title" className="hv2-eyebrow">
          {mission.eyebrow}
        </span>
        <p className="abv-mission__text">
          {words(mission.text, 'is-plain')}
          {words(mission.highlight, 'is-accent')}
        </p>
      </div>
    </section>
  );
};

export default Mission;
