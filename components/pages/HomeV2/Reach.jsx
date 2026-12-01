'use client';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from '@/lib/router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reach } from './content';
import { CountUp } from './Sections';
import { EASE, fadeUp, stagger, inView, MOTION_OK, pauseOffscreen, useIsomorphicLayoutEffect } from './motion';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

// A side panel of real campaign figures. Framer Motion: rows stagger in, bars grow.
const bar = {
  hidden: { scaleX: 0 },
  show: (share) => ({ scaleX: share, transition: { duration: 1, ease: EASE, delay: 0.25 } }),
};
const StatPanel = ({ side, title, items, footer }) => (
  <motion.aside
    className={`hv2-reach__panel hv2-reach__panel--${side}`}
    aria-label={title}
    variants={stagger(0.08)}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.3 }}
  >
    <motion.h3 variants={fadeUp}>{title}</motion.h3>
    <ul>
      {items.map((it) => (
        <motion.li key={it.key} variants={fadeUp}>
          <div className="hv2-reach__row">
            <span>
              <strong>{it.label}</strong>
              {it.sub && <small>{it.sub}</small>}
            </span>
            <b>{it.value}</b>
          </div>
          <span className="hv2-reach__bar" aria-hidden="true">
            <motion.span variants={bar} custom={it.share} />
          </span>
        </motion.li>
      ))}
    </ul>
    {footer && <motion.div className="hv2-reach__panel-foot" variants={fadeUp}>{footer}</motion.div>}
  </motion.aside>
);

/**
 * "1B+ Views Generated": a headline stat over a constellation of creators and
 * platforms orbiting one featured video.
 * Side panels (wide screens: either side of the stage; narrower: under it) list the top
 * campaigns and the view share by category, from the same case-study data as the total.
 * Framer Motion: count-up, the pill springing in with a tilt, panel bars growing.
 * GSAP: satellites burst out from the centre card on scroll, then keep drifting.
 */
const Reach = () => {
  const root = useRef(null);
  const stage = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      (ctx) => {
        const sats = gsap.utils.toArray('.hv2-reach__sat');
        const box = stage.current.getBoundingClientRect();
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;

        // Offset of each satellite from the stage centre, measured before any transform.
        const toCentre = sats.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2) };
        });

        const tl = gsap.timeline({
          scrollTrigger: { trigger: stage.current, start: 'top 75%', once: true },
        });
        tl.from('.hv2-reach__grid line', { scale: 0, transformOrigin: '50% 50%', duration: 0.8, stagger: 0.05, ease: 'power2.out' })
          .from('.hv2-reach__hero', { scale: 0.6, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, '<0.1')
          .from(
            sats,
            {
              x: (i) => toCentre[i].x,
              y: (i) => toCentre[i].y,
              scale: 0.3,
              opacity: 0,
              duration: 1,
              ease: 'expo.out',
              stagger: { each: 0.06, from: 'random' },
            },
            '-=0.45'
          );

        // Idle drift once they have landed: the wrappers move, so it never fights the burst.
        // ctx.add() registers these late tweens with the matchMedia context so cleanup reverts them.
        tl.add(() =>
          ctx.add(() => {
            const drift = gsap.utils.toArray('.hv2-reach__drift').map((el, i) =>
              gsap.to(el, {
                y: gsap.utils.random(-10, 10),
                x: gsap.utils.random(-6, 6),
                rotation: gsap.utils.random(-3, 3),
                duration: gsap.utils.random(2.6, 4),
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                delay: i * 0.1,
              })
            );
            pauseOffscreen(root.current, drift);
          })
        );
      },
      root
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="hv2-reach" aria-labelledby="hv2-reach-title">
      <motion.div className="container hv2-reach__head" variants={stagger(0.12)} {...inView}>
        <motion.div className="hv2-reach__stat" variants={fadeUp}>
          <CountUp {...reach.stat} className="hv2-reach__number" />
          <p>{reach.blurb}</p>
        </motion.div>
        <motion.h2
          id="hv2-reach-title"
          className="hv2-reach__pill"
          variants={{
            hidden: { opacity: 0, scale: 0.6, rotate: 0 },
            show: { opacity: 1, scale: 1, rotate: -2, transition: { type: 'spring', stiffness: 260, damping: 14 } },
          }}
        >
          {reach.label}
          <span className="hv2-reach__tag">
            <i className="bi bi-stars" aria-hidden="true" /> and counting
          </span>
        </motion.h2>
      </motion.div>

      <div className="hv2-reach__body container">
        <StatPanel
          side="left"
          title={reach.top.title}
          items={reach.top.items}
          footer={
            <Link to={reach.top.link.to}>
              {reach.top.link.label} <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          }
        />

        <div ref={stage} className="hv2-reach__stage">
          <svg className="hv2-reach__grid" viewBox="0 0 600 640" preserveAspectRatio="none" aria-hidden="true">
            <line x1="150" y1="40" x2="450" y2="40" />
            <line x1="80" y1="190" x2="520" y2="190" />
            <line x1="0" y1="330" x2="600" y2="330" />
            <line x1="80" y1="470" x2="520" y2="470" />
            <line x1="150" y1="610" x2="450" y2="610" />
          </svg>

          <figure className="hv2-reach__hero">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(reach.hero.src, 320)} alt={reach.hero.alt} loading="lazy" />
            <span className="hv2-reach__live">
              <i className="bi bi-play-fill" aria-hidden="true" />
            </span>
          </figure>

          {reach.satellites.map((s) => (
            <div key={s.key} className={`hv2-reach__sat hv2-reach__sat--${s.kind}`} style={{ left: s.x, top: s.y }}>
              <div className="hv2-reach__drift">
                {s.kind === 'face' && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img {...optimizedImg(s.src, 128)} alt="" loading="lazy" />
                )}
                {s.kind === 'icon' && <i className={`bi ${s.icon}`} aria-label={s.label} role="img" />}
                {s.kind === 'chip' && <span>{s.label}</span>}
              </div>
            </div>
          ))}
        </div>

        <StatPanel
          side="right"
          title={reach.categories.title}
          items={reach.categories.items}
          footer={<span>{reach.categories.note}</span>}
        />
      </div>
    </section>
  );
};

export default Reach;
