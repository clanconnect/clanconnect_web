'use client';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitTitle, PillLink, titleText } from './Title';
import { statement } from './content';
import { EASE, MOTION_OK, useIsomorphicLayoutEffect } from './motion';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

/**
 * Big typographic statement with an inline CTA, and a social-proof block on the right.
 * GSAP: the rule draws in and the avatars stack up when the block scrolls into view.
 */
const Statement = () => {
  const root = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '.hv2-stmt__proof', start: 'top 85%', once: true },
        });
        tl.from('.hv2-stmt__rule', { scaleX: 0, transformOrigin: 'left center', duration: 0.9, ease: 'power3.inOut' })
          .from('.hv2-stmt__avatars img', { x: -18, opacity: 0, scale: 0.6, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, '-=0.4')
          .from('.hv2-stmt__proof-text > *', { y: 12, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out' }, '-=0.3');
      },
      root
    );
    return () => mm.revert();
  }, []);

  const { lines, cta, proof } = statement;

  return (
    <section ref={root} className="hv2-stmt container" aria-label="Why creators and brands choose ClanConnect">
      <h2 className="visually-hidden">{titleText(lines)}</h2>
      {/* The visible headline is a div so the inline button isn't read as part of the heading. */}
      <SplitTitle
        as="div"
        size="xl"
        textHidden
        className="hv2-stmt__title"
        lines={lines}
        after={
          <motion.span
            className="hv2-stmt__cta-wrap"
            variants={{
              hidden: { opacity: 0, clipPath: 'inset(0 100% 0 0 round 999px)' },
              show: {
                opacity: 1,
                clipPath: 'inset(0 0% 0 0 round 999px)',
                transition: { duration: 0.8, ease: EASE, delay: lines.length * 0.12 + 0.2 },
              },
            }}
          >
            <PillLink to={cta.href}>{cta.label}</PillLink>
          </motion.span>
        }
      />

      <div className="hv2-stmt__proof">
        <span className="hv2-stmt__rule" aria-hidden="true" />
        <div>
          <div className="hv2-stmt__proof-head">
            <div className="hv2-stmt__avatars">
              {proof.avatars.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} {...optimizedImg(src, 64)} alt="" loading="lazy" />
              ))}
            </div>
            <strong className="hv2-stmt__proof-text">
              <span>{proof.title}</span>
            </strong>
          </div>
          <p className="hv2-stmt__proof-text">
            <span>{proof.text}</span>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Statement;
