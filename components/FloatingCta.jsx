'use client';
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Link } from '@/lib/router';
import { CTA_VARIANTS, useCtaVariant } from './ctaVariant';
import { optimizedImg } from '@/components/ui/Img';

const DEMO_URL = 'https://www.app.clanconnect.ai/request-a-demo';
const MARK = '/assets/images/clanfav-logo.png';
const EASE = [0.22, 1, 0.36, 1];

const isPricingPage = (p) => p.startsWith('/pricing') && !p.startsWith('/pricing_policy');
// The home page puts style C's buttons in its own sticky row (HomeV2 audience switch).
export const isHomePage = (p) => p === '/' || p.startsWith('/home_preview');

/** Pricing + Request a demo as two compact pills. Used by style C (and the home page row). */
export const CtaActions = ({ className = '' }) => {
  const pathname = usePathname() || '';
  return (
    <div className={`cc-actions ${className}`}>
      {!isPricingPage(pathname) && (
        <Link className="cc-actions__btn cc-actions__btn--light" to="/pricing">
          <i className="bi bi-tags" aria-hidden="true" />
          <span>Pricing</span>
        </Link>
      )}
      <Link className="cc-actions__btn cc-actions__btn--dark request_demo_btn" to={DEMO_URL}>
        <i className="bi bi-calendar2-check" aria-hidden="true" />
        <span>Request a demo</span>
      </Link>
    </div>
  );
};

/**
 * Pricing + Request a demo, always on screen. Several styles while one is chosen
 * (see components/ctaVariant.js; preview with ?cta=a…o):
 * A, Edge tabs: stacked against the right edge, labelled (icons on phones).
 * B, Bottom dock: a pill at the bottom centre; a full-width bar on phones.
 * C, Bar under header: two pills under the header at the right, following it as it hides.
 * D, In the header: rendered by layout/header.jsx, which then stops hiding on scroll.
 * E, Corner stack: both pills stacked in the bottom-right corner.
 * F, Top bar: a slim announcement bar above the header.
 * G, Split corners: Pricing bottom-left, Request a demo bottom-right.
 * H, Side tabs: two narrow tabs on the right edge with sideways text.
 * I, Promo card: a small card bottom-right with a line of copy and both buttons.
 * J, Round buttons: two round icon buttons bottom-right; labels show on hover.
 * K, Bottom bar: a slim full-width bar along the bottom of the screen.
 * L, Hanging tab: rendered by layout/header.jsx, hanging under the header's right end.
 * M, Brand dock: B with the logo mark, a "Start free" line and a brand-gradient edge.
 * N, Shrinks on scroll: a labelled pill bottom-right that shrinks to icons while scrolling.
 * O, Chat greeting: logo-mark avatar with a speech bubble holding both buttons.
 * Pricing is left out on the pricing page itself.
 */
const FloatingCta = () => {
  const pathname = usePathname() || '';
  const reduce = useReducedMotion();
  const { variant, preview, setVariant } = useCtaVariant();
  const onPricing = isPricingPage(pathname);

  // Style N: true while the page is scrolling, false once it has been still for a moment.
  const [scrolling, setScrolling] = useState(false);
  const settle = useRef(null);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', () => {
    if (variant !== 'n') return;
    setScrolling(true);
    clearTimeout(settle.current);
    settle.current = setTimeout(() => setScrolling(false), 600);
  });
  useEffect(() => () => clearTimeout(settle.current), []);

  const slide = (i) => ({
    initial: reduce ? { opacity: 0 } : { x: '110%' },
    animate: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE, delay: 0.4 + i * 0.08 } },
  });

  const rise = (i) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE, delay: 0.4 + i * 0.08 } },
  });

  return (
    <>
      {variant === 'a' && (
        <nav className="cc-float" aria-label="Quick actions">
          {!onPricing && (
            <motion.div {...slide(0)}>
              <Link className="cc-float__btn cc-float__btn--light" to="/pricing">
                <span className="cc-float__icon" aria-hidden="true">
                  <i className="bi bi-tags" />
                </span>
                <span className="cc-float__label">Pricing</span>
              </Link>
            </motion.div>
          )}
          <motion.div {...slide(onPricing ? 0 : 1)}>
            <Link className="cc-float__btn cc-float__btn--dark request_demo_btn" to={DEMO_URL}>
              <span className="cc-float__icon" aria-hidden="true">
                <i className="bi bi-calendar2-check" />
                <span className="cc-float__pulse" />
              </span>
              <span className="cc-float__label">
                Request a demo <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </span>
            </Link>
          </motion.div>
        </nav>
      )}

      {variant === 'b' && (
        <motion.nav
          className="cc-dock"
          aria-label="Quick actions"
          initial={reduce ? { opacity: 0 } : { y: '160%' }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE, delay: 0.4 } }}
        >
          {!onPricing && (
            <Link className="cc-dock__btn cc-dock__btn--light" to="/pricing">
              <i className="bi bi-tags" aria-hidden="true" /> Pricing
            </Link>
          )}
          <Link className="cc-dock__btn cc-dock__btn--dark request_demo_btn" to={DEMO_URL}>
            <span className="cc-float__icon" aria-hidden="true">
              <i className="bi bi-calendar2-check" />
              <span className="cc-float__pulse" />
            </span>
            Request a demo
          </Link>
        </motion.nav>
      )}

      {variant === 'c' && !isHomePage(pathname) && (
        <motion.nav
          className="cc-topbar"
          aria-label="Quick actions"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE, delay: 0.3 } }}
        >
          <CtaActions />
        </motion.nav>
      )}

      {variant === 'e' && (
        <nav className="cc-corner" aria-label="Quick actions">
          {!onPricing && (
            <motion.div {...rise(0)}>
              <Link className="cc-corner__btn cc-corner__btn--light" to="/pricing">
                <i className="bi bi-tags" aria-hidden="true" /> Pricing
              </Link>
            </motion.div>
          )}
          <motion.div {...rise(1)}>
            <Link className="cc-corner__btn cc-corner__btn--dark request_demo_btn" to={DEMO_URL}>
              <span className="cc-float__icon" aria-hidden="true">
                <i className="bi bi-calendar2-check" />
                <span className="cc-float__pulse" />
              </span>
              Request a demo
            </Link>
          </motion.div>
        </nav>
      )}

      {variant === 'f' && (
        <div className="cc-announce" role="region" aria-label="Plans and demo">
          <div className="container cc-announce__inner">
            <p>
              <i className="bi bi-stars" aria-hidden="true" />
              <span>
                Free plans for brands and creators<span className="cc-announce__more">, upgrade any time</span>.
              </span>
            </p>
            <div className="cc-announce__actions">
              {!onPricing && (
                <Link className="cc-announce__link" to="/pricing">
                  See pricing
                </Link>
              )}
              <Link className="cc-announce__btn request_demo_btn" to={DEMO_URL}>
                Request a demo <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {variant === 'g' && (
        <>
          {!onPricing && (
            <motion.div className="cc-split cc-split--left" {...rise(0)}>
              <Link className="cc-corner__btn cc-corner__btn--light cc-split__btn" to="/pricing">
                <i className="bi bi-tags" aria-hidden="true" /> Pricing
              </Link>
            </motion.div>
          )}
          <motion.div className="cc-split cc-split--right" {...rise(1)}>
            <Link className="cc-corner__btn cc-corner__btn--dark request_demo_btn" to={DEMO_URL}>
              <span className="cc-float__icon" aria-hidden="true">
                <i className="bi bi-calendar2-check" />
                <span className="cc-float__pulse" />
              </span>
              Request a demo
            </Link>
          </motion.div>
        </>
      )}

      {variant === 'h' && (
        // CSS slide-in (not Framer), so the tabs show even if the script animation never runs
        // (seen on iPhone Safari).
        <nav className="cc-side" aria-label="Quick actions">
          {!onPricing && (
            <div className="cc-side__item" style={{ '--i': 0 }}>
              <Link className="cc-side__tab cc-side__tab--light" to="/pricing">
                <i className="bi bi-tags" aria-hidden="true" />
                <span>Pricing</span>
              </Link>
            </div>
          )}
          <div className="cc-side__item" style={{ '--i': 1 }}>
            <Link className="cc-side__tab cc-side__tab--dark request_demo_btn" to={DEMO_URL}>
              <i className="bi bi-calendar2-check" aria-hidden="true" />
              <span>Request a demo</span>
            </Link>
          </div>
        </nav>
      )}

      {variant === 'i' && (
        <motion.aside className="cc-promo" aria-label="Plans and demo" {...rise(0)}>
          <p className="cc-promo__title">
            <span className="cc-float__icon" aria-hidden="true">
              <i className="bi bi-stars" />
            </span>
            Ready to grow with creators?
          </p>
          <p className="cc-promo__text">Start free, or let us show you around.</p>
          <div className="cc-promo__actions">
            {!onPricing && (
              <Link className="cc-promo__btn cc-promo__btn--light" to="/pricing">
                Pricing
              </Link>
            )}
            <Link className="cc-promo__btn cc-promo__btn--dark request_demo_btn" to={DEMO_URL}>
              Request a demo <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          </div>
        </motion.aside>
      )}

      {variant === 'j' && (
        <nav className="cc-fab" aria-label="Quick actions">
          {!onPricing && (
            <motion.div {...rise(0)}>
              <Link className="cc-fab__btn cc-fab__btn--light" to="/pricing" aria-label="Pricing">
                <i className="bi bi-tags" aria-hidden="true" />
                <span className="cc-fab__tip">Pricing</span>
              </Link>
            </motion.div>
          )}
          <motion.div {...rise(1)}>
            <Link className="cc-fab__btn cc-fab__btn--dark request_demo_btn" to={DEMO_URL} aria-label="Request a demo">
              <span className="cc-float__icon" aria-hidden="true">
                <i className="bi bi-calendar2-check" />
                <span className="cc-float__pulse" />
              </span>
              <span className="cc-fab__tip">Request a demo</span>
            </Link>
          </motion.div>
        </nav>
      )}

      {variant === 'k' && (
        <motion.div
          className="cc-bottombar"
          role="region"
          aria-label="Plans and demo"
          initial={reduce ? { opacity: 0 } : { y: '100%' }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE, delay: 0.4 } }}
        >
          <div className="container cc-bottombar__inner">
            <p>
              <strong>Free plans</strong> for brands and creators. Upgrade any time.
            </p>
            <div className="cc-bottombar__actions">
              {!onPricing && (
                <Link className="cc-actions__btn cc-actions__btn--light" to="/pricing">
                  <i className="bi bi-tags" aria-hidden="true" />
                  <span>Pricing</span>
                </Link>
              )}
              <Link className="cc-actions__btn cc-actions__btn--dark request_demo_btn" to={DEMO_URL}>
                <i className="bi bi-calendar2-check" aria-hidden="true" />
                <span>Request a demo</span>
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* L (hanging tab) is drawn by layout/header.jsx, so it hangs from the header. */}

      {variant === 'm' && (
        <motion.nav
          className="cc-bdock"
          aria-label="Quick actions"
          initial={reduce ? { opacity: 0 } : { y: '160%' }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE, delay: 0.4 } }}
        >
          <span className="cc-bdock__brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(MARK, 28)} alt="" width="28" height="28" />
            <span>
              <strong>Start free</strong>
              <small>Brands &amp; creators</small>
            </span>
          </span>
          {!onPricing && (
            <Link className="cc-dock__btn cc-dock__btn--light" to="/pricing">
              Pricing
            </Link>
          )}
          <Link className="cc-dock__btn cc-bdock__demo request_demo_btn" to={DEMO_URL}>
            Request a demo <i className="bi bi-arrow-up-right" aria-hidden="true" />
          </Link>
        </motion.nav>
      )}

      {variant === 'n' && (
        <motion.nav
          className={`cc-shrink${scrolling ? ' is-small' : ''}`}
          aria-label="Quick actions"
          {...rise(0)}
        >
          {!onPricing && (
            <Link className="cc-shrink__btn cc-shrink__btn--light" to="/pricing" aria-label="Pricing">
              <i className="bi bi-tags" aria-hidden="true" />
              <span className="cc-shrink__label">Pricing</span>
            </Link>
          )}
          <Link className="cc-shrink__btn cc-shrink__btn--dark request_demo_btn" to={DEMO_URL} aria-label="Request a demo">
            <span className="cc-float__icon" aria-hidden="true">
              <i className="bi bi-calendar2-check" />
              <span className="cc-float__pulse" />
            </span>
            <span className="cc-shrink__label">Request a demo</span>
          </Link>
        </motion.nav>
      )}

      {variant === 'o' && (
        <aside className="cc-chat" aria-label="Plans and demo">
          <motion.div className="cc-chat__bubble" {...rise(1)}>
            <p>
              <strong>Hi there!</strong> Want to see how ClanConnect works?
            </p>
            <div className="cc-chat__actions">
              <Link className="cc-chat__chip cc-chat__chip--dark request_demo_btn" to={DEMO_URL}>
                <i className="bi bi-calendar2-check" aria-hidden="true" /> Request a demo
              </Link>
              {!onPricing && (
                <Link className="cc-chat__chip" to="/pricing">
                  <i className="bi bi-tags" aria-hidden="true" /> See pricing
                </Link>
              )}
            </div>
          </motion.div>
          <motion.span className="cc-chat__avatar" aria-hidden="true" {...rise(0)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(MARK, 34)} alt="" width="34" height="34" />
            <span className="cc-chat__online" />
          </motion.span>
        </aside>
      )}

      {/* Preview-only switcher (?cta=a…o). */}
      <AnimatePresence>
        {preview && (
          <motion.nav
            className="nvx-switch nvx-switch--cta"
            aria-label="Button style previews"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <span>Buttons</span>
            {Object.entries(CTA_VARIANTS).map(([key, name]) => (
              <button
                key={key}
                type="button"
                className={key === variant ? 'is-on' : undefined}
                aria-pressed={key === variant}
                aria-label={`${key.toUpperCase()}: ${name}`}
                title={name}
                onClick={() => setVariant(key)}
              >
                {/* Letters only, to stay clear of the buttons; the picked one is named. */}
                <strong>{key.toUpperCase()}</strong>
                {key === variant && <span> {name}</span>}
              </button>
            ))}
            <button type="button" onClick={() => setVariant(null)} aria-label="Exit button preview">
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingCta;
