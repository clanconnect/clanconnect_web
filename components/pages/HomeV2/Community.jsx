'use client';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { community, influencerPoints, APP_URL } from './content';
import { SplitTitle, PillLink } from './Title';
import { fadeUp, stagger, inView, MOTION_OK, pauseOffscreen, useIsomorphicLayoutEffect } from './motion';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

const Card = ({ card, hidden }) => (
  <div className={`hv2-comm__card hv2-comm__card--${card.tone}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img {...optimizedImg(card.src, 240)} alt={hidden ? '' : card.alt} loading="lazy" draggable="false" />
  </div>
);

/**
 * Creator Community: an endless row of staggered portrait cards.
 * GSAP: seamless marquee (speeds up with scroll velocity, eases to a stop on hover)
 *       and the background wordmark sliding on scroll.
 * Framer Motion: heading/caption fade up, cards rise in with a stagger.
 */
const Community = () => {
  const root = useRef(null);
  const track = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        // The track holds the card list twice, so shifting it by half its width loops seamlessly.
        const loop = gsap.to(track.current, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
        pauseOffscreen(root.current, [loop]);

        let resting = 1;
        const setSpeed = (v, d = 0.6) => gsap.to(loop, { timeScale: v, duration: d, overwrite: true });

        const st = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(1, 4, 1 + Math.abs(self.getVelocity()) / 600);
            if (resting && boost > 1.05) {
              setSpeed(boost, 0.2);
              gsap.delayedCall(0.25, () => resting && setSpeed(1, 1.2));
            }
          },
        });

        const el = track.current;
        const pause = () => { resting = 0; setSpeed(0); };
        const play = () => { resting = 1; setSpeed(1); };
        el.addEventListener('mouseenter', pause);
        el.addEventListener('mouseleave', play);

        gsap.fromTo(
          '.hv2-comm__mark',
          { xPercent: 8 },
          {
            xPercent: -8,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );

        return () => {
          st.kill();
          el.removeEventListener('mouseenter', pause);
          el.removeEventListener('mouseleave', play);
        };
      },
      root
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="hv2-comm" aria-labelledby="hv2-comm-title">
      <span className="hv2-comm__mark" aria-hidden="true">
        ClanConnect
      </span>

      <motion.div className="container" variants={stagger(0.1)} {...inView}>
        <SplitTitle id="hv2-comm-title" lines={[['For Influencers &'], ['Talent Partners', 'bold']]} />
      </motion.div>

      <div className="hv2-comm__viewport">
        {/* The track is far wider than the screen (two copies of every card), so a share-of-element
            threshold never trips on phones (~9% visible): trigger once it's 20% up the viewport. */}
        <motion.ul
          ref={track}
          className="hv2-comm__track"
          variants={stagger(0.06)}
          {...inView}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -20% 0px' }}
        >
          {[0, 1].map((copy) =>
            community.map((card) => (
              <motion.li
                key={`${copy}-${card.key}`}
                className="hv2-comm__slot"
                variants={fadeUp}
                aria-hidden={copy === 1 || undefined}
              >
                <Card card={card} hidden={copy === 1} />
              </motion.li>
            ))
          )}
        </motion.ul>
      </div>

      <div className="container">
        {/* Live homepage "For Influencers & Talent Partners" points. */}
        <motion.ul className="hv2-comm__points" variants={stagger(0.08)} {...inView}>
          {influencerPoints.map((p) => (
            <motion.li key={p.bannerCaptionCenterTitle} variants={fadeUp}>
              <strong>{p.bannerCaptionCenterTitle}</strong>
              <span>{p.bannerCaptionBottomTitle}</span>
            </motion.li>
          ))}
        </motion.ul>
        <motion.div className="hv2-comm__cta" variants={fadeUp} {...inView}>
          <PillLink to={APP_URL} target="_blank">
            Sign Up Now
          </PillLink>
        </motion.div>
      </div>
    </section>
  );
};

export default Community;
