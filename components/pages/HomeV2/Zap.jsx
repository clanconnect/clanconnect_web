'use client';
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { zap } from './content';
import { SplitTitle, PillLink } from './Title';
import { EASE, fadeUp, stagger, inView, MOTION_OK, pauseOffscreen, useIsomorphicLayoutEffect } from './motion';

gsap.registerPlugin(ScrollTrigger);

// Children of a phone screen appear one after another.
const screenSeq = {
  hidden: {},
  show: { transition: { staggerChildren: 0.16, delayChildren: 0.15 } },
};
const pop = {
  hidden: { opacity: 0, y: 14, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: EASE } },
};

const ToolIcon = ({ icon }) =>
  icon.src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={icon.src} alt="" width={24} height={24} />
  ) : (
    <i className={`bi ${icon.bi}`} aria-hidden="true" />
  );

/* ---------- Phone screens: illustrative UI, built in markup so they stay sharp and light ---------- */

const AutomationsScreen = () => (
  <motion.div className="hv2-zap__screen hv2-zap__screen--dm" variants={screenSeq} initial="hidden" animate="show">
    <motion.div className="hv2-zap__post" variants={pop}>
      <span className="hv2-zap__post-img"><i className="bi bi-play-fill" aria-hidden="true" /></span>
      <div>
        <strong>New reel is live!</strong>
        <small>Comment &ldquo;LINK&rdquo; and I&rsquo;ll DM it to you</small>
      </div>
    </motion.div>
    <motion.div className="hv2-zap__comment" variants={pop}>
      <span className="hv2-zap__avatar hv2-zap__avatar--a">R</span>
      <p><b>riya.styles</b> LINK please 😍</p>
    </motion.div>
    <motion.div className="hv2-zap__comment hv2-zap__comment--reply" variants={pop}>
      <span className="hv2-zap__avatar hv2-zap__avatar--you">
        <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
      </span>
      <p><b>you</b> Sent you a DM ✨</p>
    </motion.div>
    <motion.div className="hv2-zap__dm-label" variants={pop}>
      <i className="bi bi-send-fill" aria-hidden="true" /> Direct message
    </motion.div>
    <motion.div className="hv2-zap__bubble" variants={pop}>Hey Riya! Here&rsquo;s the link you asked for 👇</motion.div>
    <motion.div className="hv2-zap__product" variants={pop}>
      <span className="hv2-zap__product-img"><i className="bi bi-headphones" aria-hidden="true" /></span>
      <div>
        <strong>Wireless Headphones</strong>
        <small>₹1,999</small>
      </div>
      <span className="hv2-zap__btn">Shop</span>
    </motion.div>
    <motion.div className="hv2-zap__bubble hv2-zap__bubble--them" variants={pop}>Ordered! Thank you 🛍️</motion.div>
  </motion.div>
);

const BIO_LINKS = [
  ['bi-shop', 'My Store'],
  ['bi-youtube', 'Latest YouTube video'],
  ['bi-stars', 'Collab with me'],
  ['bi-envelope', 'Contact me'],
];
const LinkInBioScreen = () => (
  <motion.div className="hv2-zap__screen hv2-zap__screen--bio" variants={screenSeq} initial="hidden" animate="show">
    <motion.span className="hv2-zap__bio-avatar" variants={pop}>A</motion.span>
    <motion.div className="hv2-zap__bio-name" variants={pop}>
      <strong>Ananya</strong>
      <small>Beauty · Travel · Everyday picks</small>
    </motion.div>
    <motion.div className="hv2-zap__bio-socials" variants={pop}>
      {['bi-instagram', 'bi-youtube', 'bi-facebook', 'bi-link-45deg'].map((i) => (
        <span key={i}><i className={`bi ${i}`} aria-hidden="true" /></span>
      ))}
    </motion.div>
    {BIO_LINKS.map(([icon, label]) => (
      <motion.div key={label} className="hv2-zap__bio-link" variants={pop}>
        <i className={`bi ${icon}`} aria-hidden="true" /> {label}
      </motion.div>
    ))}
  </motion.div>
);

const PRODUCTS = [
  ['bi-headphones', 'Headphones', '₹1,999', 'a'],
  ['bi-smartwatch', 'Smart Watch', '₹2,999', 'b'],
  ['bi-backpack', 'Backpack', '₹1,499', 'c'],
  ['bi-droplet', 'Face Serum', '₹649', 'd'],
];
const StorefrontScreen = () => (
  <motion.div className="hv2-zap__screen hv2-zap__screen--store" variants={screenSeq} initial="hidden" animate="show">
    <motion.div className="hv2-zap__store-head" variants={pop}>
      <span className="hv2-zap__bio-avatar hv2-zap__bio-avatar--sm">A</span>
      <div>
        <strong>Ananya&rsquo;s Picks</strong>
        <small>Things I actually use</small>
      </div>
      <i className="bi bi-bag" aria-hidden="true" />
    </motion.div>
    <motion.div className="hv2-zap__store-banner" variants={pop}>
      <small>Handpicked for you</small>
      <strong>Best Picks</strong>
    </motion.div>
    <div className="hv2-zap__grid">
      {PRODUCTS.map(([icon, name, price, tone]) => (
        <motion.div key={name} className="hv2-zap__card" variants={pop}>
          <span className={`hv2-zap__card-img hv2-zap__card-img--${tone}`}><i className={`bi ${icon}`} aria-hidden="true" /></span>
          <strong>{name}</strong>
          <small>{price}</small>
          <span className="hv2-zap__btn hv2-zap__btn--block">Buy now</span>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

const SCREENS = {
  automations: AutomationsScreen,
  'link-in-bio': LinkInBioScreen,
  storefront: StorefrontScreen,
};

/**
 * The Zap bolt sits on the crest of a wide arc while the platforms and tools it connects
 * glide along the arc behind it, fading out at both ends.
 * GSAP ticker drives one shared angle; each icon's position, size and fade come from its
 * place on the arc. Paused off-screen; static under reduced motion.
 */
const ArcIcon = ({ icon, tone }) => (
  <span className={`hv2-zap__orb hv2-zap__orb--${tone}`}>
    <i className={`bi ${icon}`} aria-hidden="true" />
  </span>
);
const ZapArc = () => {
  const wrap = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    let radius = 0;
    let step = 0; // degrees between neighbouring icons
    let offset = 0;

    const layout = () => {
      const w = el.clientWidth;
      // Wider screens get a flatter, wider arc; phones a tighter one.
      radius = Math.max(420, Math.min(1300, w * 1.05));
      const gap = w < 600 ? 66 : 104; // px between icons along the arc
      step = ((gap / radius) * 180) / Math.PI;
      el.style.setProperty('--zap-r', `${radius}px`);
    };
    // Looked up every frame (not cached) so a remount can never leave us writing to old nodes.
    const place = () => {
      const orbs = el.querySelectorAll('.hv2-zap__orb');
      const span = orbs.length * step; // the loop length, in degrees
      orbs.forEach((orb, i) => {
        const a = ((((i * step + offset) % span) + span) % span) - span / 2; // -span/2 .. span/2
        const rad = (a * Math.PI) / 180;
        const x = radius * Math.sin(rad);
        const y = radius * (1 - Math.cos(rad));
        const edge = Math.abs(a) / (span / 2); // 0 at the crest, 1 at the ends
        const behindBolt = Math.abs(a) < step * 0.75;
        orb.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1.05 - edge * 0.35).toFixed(3)})`;
        orb.style.opacity = behindBolt ? '0' : Math.max(0, 1 - edge ** 3).toFixed(3);
      });
    };

    layout();
    place();
    const ro = new ResizeObserver(() => {
      layout();
      place();
    });
    ro.observe(el);

    // Glide only when motion is allowed and the arc is on screen.
    const motionOk = window.matchMedia(MOTION_OK).matches;
    let running = false;
    const tick = (_time, deltaMs) => {
      offset += (deltaMs / 1000) * step * 0.35; // about one icon every 3 seconds
      place();
    };
    const run = (on) => {
      if (!motionOk || on === running) return;
      running = on;
      if (on) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    };
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => run(self.isActive),
    });
    run(st.isActive);

    return () => {
      run(false);
      st.kill();
      ro.disconnect();
    };
  }, []);

  return (
    <motion.div
      ref={wrap}
      className="hv2-zap__arc"
      role="img"
      aria-label={zap.orbitLabel}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } }}
      viewport={{ once: true, amount: 0.4 }}
    >
      <span className="hv2-zap__arc-line" aria-hidden="true" />
      <div className="hv2-zap__orbs" aria-hidden="true">
        {zap.orbit.map((o, i) => (
          <ArcIcon key={i} {...o} />
        ))}
      </div>
      <span className="hv2-zap__core" aria-hidden="true">
        <i className="bi bi-lightning-charge-fill" />
      </span>
    </motion.div>
  );
};

/**
 * Zap: the creator toolkit (Automations, Link in Bio, Storefront).
 * - Pick a tool (no autoplay); the phone shows a small working preview of it.
 * - Desktop: tools are a list beside the phone. Phones/tablets: tools are a scrolling
 *   chip row above the phone, with the picked tool's details underneath.
 * - Framer Motion: list and phone reveal, the active marker slides (layoutId),
 *   screens swap and build up step by step.
 * - GSAP: the bolt and glow behind the phone float (paused while off-screen).
 */
const Zap = () => {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const tool = zap.tools[active];
  const Screen = SCREENS[tool.key];

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const loops = [
          gsap.to('.hv2-zap__bolt', { y: -16, rotate: 6, duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true }),
          gsap.to('.hv2-zap__glow', { scale: 1.12, duration: 3.4, ease: 'sine.inOut', repeat: -1, yoyo: true }),
        ];
        pauseOffscreen(root.current, loops);
      },
      root
    );
    return () => mm.revert();
  }, []);

  const onKeyDown = (e) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + zap.tools.length) % zap.tools.length;
    setActive(next);
    root.current?.querySelector(`#hv2-zap-tab-${next}`)?.focus();
  };

  return (
    <section ref={root} className="hv2-zap container" aria-labelledby="hv2-zap-title">
      <motion.div className="hv2-zap__head" variants={stagger(0.1)} {...inView}>
        <motion.span className="hv2-zap__eyebrow" variants={fadeUp}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zap.bolt} alt="" width={10} height={17} /> {zap.eyebrow}
        </motion.span>
        <SplitTitle id="hv2-zap-title" lines={zap.title} />
        <motion.p variants={fadeUp}>{zap.text}</motion.p>
      </motion.div>

      <ZapArc />

      <motion.div className="hv2-zap__cta" variants={fadeUp} {...inView}>
        <PillLink to={zap.cta.href} target="_blank">
          {zap.cta.label}
        </PillLink>
      </motion.div>

      <div className="hv2-zap__body">
        <motion.div className="hv2-zap__tools" role="tablist" aria-label="Zap tools" onKeyDown={onKeyDown} variants={stagger(0.08)} {...inView}>
          {zap.tools.map((t, i) => {
            const isActive = i === active;
            return (
              <motion.button
                key={t.key}
                id={`hv2-zap-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="hv2-zap-panel"
                tabIndex={isActive ? 0 : -1}
                className={`hv2-zap__tool${isActive ? ' is-active' : ''}`}
                onClick={(e) => {
                  setActive(i);
                  // Phones: slide a half-hidden chip fully into the row (no page scroll).
                  const row = e.currentTarget.parentElement;
                  const el = e.currentTarget;
                  if (row.scrollWidth > row.clientWidth) {
                    row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
                  }
                }}
                variants={fadeUp}
              >
                {isActive && (
                  <motion.span layoutId="hv2-zap-active" className="hv2-zap__tool-bg" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />
                )}
                <span className="hv2-zap__tool-icon">
                  <ToolIcon icon={t.icon} />
                </span>
                <span className="hv2-zap__tool-name">
                  <strong>{t.title}</strong>
                  <small>{t.tag}</small>
                </span>
                {/* Desktop: details open inside the active row. */}
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.span
                      className="hv2-zap__tool-more"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1, transition: { duration: 0.45, ease: EASE } }}
                      exit={{ height: 0, opacity: 0, transition: { duration: 0.25 } }}
                    >
                      <span className="hv2-zap__tool-text">{t.text}</span>
                      <span className="hv2-zap__points">
                        {t.points.map((p) => (
                          <span key={p}>
                            <i className="bi bi-check2" aria-hidden="true" /> {p}
                          </span>
                        ))}
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </motion.div>

        <div id="hv2-zap-panel" role="tabpanel" aria-labelledby={`hv2-zap-tab-${active}`} className="hv2-zap__panel">
          {/* Phones/tablets: the picked tool's details sit above the phone instead. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tool.key}
              className="hv2-zap__detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.35 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <p>{tool.text}</p>
              <ul className="hv2-zap__points">
                {tool.points.map((p) => (
                  <li key={p}>
                    <i className="bi bi-check2" aria-hidden="true" /> {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>

          <motion.div
            className="hv2-zap__stage"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } }}
            viewport={{ once: true, amount: 0.3 }}
          >
            <span className="hv2-zap__glow" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hv2-zap__bolt" src={zap.bolt} alt="" aria-hidden="true" />
            <div className="hv2-zap__phone" aria-label={`Preview of ${tool.title}`} role="img">
              <span className="hv2-zap__notch" aria-hidden="true" />
              <div className="hv2-zap__appbar" aria-hidden="true">
                <ToolIcon icon={tool.icon} />
                <span>{tool.title}</span>
              </div>
              <div aria-hidden="true">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={tool.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                    <Screen />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Zap;
