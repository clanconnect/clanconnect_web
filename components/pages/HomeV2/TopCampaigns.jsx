'use client';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/router';
import { topCampaigns } from './content';
import { SplitTitle, PillLink } from './Title';
import { EASE, fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from './motion';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

// Framer Motion: cards wipe up into view one after another.
const cardReveal = {
  hidden: { opacity: 0, y: 40, clipPath: 'inset(30% 0 0 0 round 28px)' },
  show: {
    opacity: 1,
    y: 0,
    clipPath: 'inset(0% 0 0 0 round 28px)',
    transition: { duration: 0.9, ease: EASE },
  },
};

// Outer div is GSAP's (parallax), inner article is Framer's (reveal), so they never fight over `y`.
const CampaignCard = ({ item, area }) => (
  <div className={`hv2-top__card hv2-top__card--${area}`}>
    <motion.article className="hv2-top__inner" variants={cardReveal}>
      <Link to={item.href} className="hv2-top__link" aria-label={`${item.title} case study, ${item.views} views`}>
        <div className="hv2-top__media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...optimizedImg(item.image, 480)} alt="" loading="lazy" />
        </div>
        <div className="hv2-top__bar">
          <span>
            <strong>{item.views}</strong> views
            <small>{item.title}</small>
          </span>
          <span className="hv2-top__go" aria-hidden="true">
            <i className="bi bi-arrow-right" />
          </span>
        </div>
      </Link>
    </motion.article>
  </div>
);

const AREAS = ['a', 'b', 'c', 'd'];

/**
 * "Top Campaigns Of The Month": staggered grid of campaign cards.
 * GSAP: the photos drift inside their frames, and the middle column moves against the others on scroll.
 */
const TopCampaigns = () => {
  const root = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      `${MOTION_OK} and (min-width: 768px)`,
      () => {
        const scrub = {
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        };
        gsap.fromTo('.hv2-top__card--b, .hv2-top__card--c', { y: 40 }, { y: -40, ease: 'none', scrollTrigger: scrub });
        gsap.fromTo('.hv2-top__card--a, .hv2-top__card--d', { y: -20 }, { y: 20, ease: 'none', scrollTrigger: scrub });
        gsap.utils.toArray('.hv2-top__media img').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('.hv2-top__card'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        });
      },
      root,
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="hv2-top container" aria-labelledby="hv2-top-title">
      <motion.div className="hv2-top__grid" variants={stagger(0.14)} {...inView}>
        <motion.div className="hv2-top__head" variants={fadeUp}>
          <SplitTitle id="hv2-top-title" size="md" lines={topCampaigns.title} />
          {topCampaigns.text && <p>{topCampaigns.text}</p>}
          <PillLink to="/case_studies" variant="outline" className="hv2-top__all">
            View all case studies
          </PillLink>
        </motion.div>
        {topCampaigns.items.slice(0, 4).map((item, i) => (
          <CampaignCard key={item.id} item={item} area={AREAS[i]} />
        ))}
      </motion.div>
    </section>
  );
};

export default TopCampaigns;
