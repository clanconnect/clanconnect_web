'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { appDownload } from './content';
import { STORE_BADGES, detectStore } from '@/lib/storeLinks';
import { EASE, fadeUp, stagger, inView, MOTION_OK, pauseOffscreen, useIsomorphicLayoutEffect } from './motion';
import { SplitTitle } from './Title';
import { optimizedImg } from '@/components/ui/Img';

gsap.registerPlugin(ScrollTrigger);

// Framer Motion: the three posters rise and fan out (left, centre, right).
const FAN = [
  { rotate: -9, x: '-58%', y: 40, z: 1 },
  { rotate: 0, x: '0%', y: 0, z: 3 },
  { rotate: 9, x: '58%', y: 40, z: 2 },
];

/**
 * "Get the app": one app for creators and brands, with both store badges.
 * - A For Creators / For Brands switch swaps the feature list and the App Store posters.
 * - On a phone, the badge for that device comes first and is marked.
 * - Framer Motion: posters fan in and swap, copy and badges stagger.
 * - GSAP: the poster slots float (paused while off-screen).
 */
const AppDownload = ({ only }) => {
  const root = useRef(null);
  const [device, setDevice] = useState(null);
  // `only` locks the section to one audience and hides the switch.
  const [aud, setAud] = useState(() => Math.max(0, appDownload.audiences.findIndex((a) => a.key === only)));
  const audience = appDownload.audiences[aud];
  const stageRef = useRef(null);
  const stageSeen = useInView(stageRef, { once: true, amount: 0.3 });

  useEffect(() => setDevice(detectStore()), []);

  // Matching store first on phones; desktop keeps App Store, Google Play.
  const badges = device ? [...STORE_BADGES].sort((a) => (a.key === device ? -1 : 1)) : STORE_BADGES;

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const floats = gsap.utils.toArray('.hv2-app__float').map((el, i) =>
          gsap.to(el, { y: i === 1 ? -14 : -9, duration: 3 + i * 0.5, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1 + i * 0.3 })
        );
        pauseOffscreen(root.current, floats);
      },
      root
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="get-the-app" className="hv2-app container" aria-labelledby="hv2-app-title">
      <div className="hv2-app__card">
        <motion.div className="hv2-app__copy" variants={stagger(0.1)} {...inView}>
          <motion.span className="hv2-app__eyebrow" variants={fadeUp}>
            <i className="bi bi-phone" aria-hidden="true" /> {appDownload.eyebrow}
          </motion.span>
          <SplitTitle id="hv2-app-title" size="md" tone="white" lines={appDownload.title} />
          <motion.p variants={fadeUp}>{appDownload.text}</motion.p>

          {/* Framer Motion: the switch pill slides (layoutId) and the list swaps. */}
          {!only && (
          <motion.div className="hv2-switch hv2-switch--dark" role="radiogroup" aria-label="Show app features for" variants={fadeUp}>
            {appDownload.audiences.map((a, i) => (
              <button
                key={a.key}
                type="button"
                role="radio"
                aria-checked={i === aud}
                className={i === aud ? 'is-active' : undefined}
                onClick={() => setAud(i)}
              >
                {i === aud && (
                  <motion.span layoutId="hv2-app-switch" className="hv2-switch__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                )}
                <span className="hv2-switch__label">{a.label}</span>
              </button>
            ))}
          </motion.div>
          )}

          <motion.div variants={fadeUp}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.ul
                key={audience.key}
                className="hv2-app__features"
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
                variants={stagger(0.06)}
              >
                {audience.features.map((f) => (
                  <motion.li key={f.title} variants={fadeUp}>
                    <i className={`bi ${f.icon}`} aria-hidden="true" />
                    {f.title}
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </motion.div>

          <motion.div className="hv2-app__badges" variants={fadeUp}>
            {badges.map((b) => (
              <motion.a
                key={b.key}
                href={b.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`hv2-app__badge${device === b.key ? ' is-yours' : ''}`}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(b.src, 186)} alt={b.alt} width="186" height="55" loading="lazy" />
                {device === b.key && <span className="hv2-app__yours">For your phone</span>}
              </motion.a>
            ))}
          </motion.div>
          <motion.small className="hv2-app__note" variants={fadeUp}>
            Free to download · Available on iOS and Android
          </motion.small>
        </motion.div>

        {/* Three fixed slots float (GSAP); the posters inside swap per audience (Framer). */}
        <div ref={stageRef} className="hv2-app__phones" aria-live="polite">
          {[0, 1, 2].map((slot) => {
            const p = audience.posters[slot];
            return (
              <div key={slot} className={`hv2-app__slot hv2-app__slot--${slot}`} style={{ zIndex: FAN[slot].z }}>
                <div className="hv2-app__float">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={p.key}
                      className="hv2-app__poster"
                      initial={{ opacity: 0, y: 140, rotate: 0, x: '0%', scale: 0.92 }}
                      animate={
                        stageSeen
                          ? { opacity: 1, y: FAN[slot].y, rotate: FAN[slot].rotate, x: FAN[slot].x, scale: 1 }
                          : { opacity: 0, y: 140, rotate: 0, x: '0%', scale: 0.92 }
                      }
                      exit={{ opacity: 0, y: 60, rotate: 0, x: '0%', scale: 0.9, transition: { duration: 0.3, ease: 'easeIn' } }}
                      transition={{ duration: 0.9, ease: EASE, delay: 0.1 + slot * 0.1 }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...optimizedImg(p.src, 300)} alt={p.alt} loading="lazy" />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AppDownload;
