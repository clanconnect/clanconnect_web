'use client';
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Link, NavLink } from '@/lib/router';
import Img from '@/components/ui/Img';
import { useCtaVariant } from '@/components/ctaVariant';

const clanLogo = '/assets/images/clan-logo.png';

// Same destinations as the previous header.
const NAV = [
  { to: '/', label: 'Home' },
  { to: '/about_us', label: 'About' },
  { to: '/case_studies', label: 'Case Studies' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/news', label: 'In News' },
];
const DEMO_URL = 'https://www.app.clanconnect.ai/request-a-demo';
const SIGNUP_URL = 'https://app.clanconnect.ai';
const LOGIN_URL = 'https://app.clanconnect.ai/login';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Site header: a floating glass bar.
 * - Hides while scrolling down, returns on scroll up (Framer useScroll).
 * - Gains a solid backdrop once the page has scrolled.
 * - The active link has a pill that slides between items (layoutId).
 * - On small screens, a full-screen menu with staggered links.
 * Kept fixed and within the old header's height so existing pages don't shift.
 */
export const Header = () => {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  // Button style D puts Pricing + Request a demo in the header, so it stays on screen.
  const ctaVariant = useCtaVariant().variant;
  const pinned = ctaVariant === 'd';
  useEffect(() => {
    if (pinned) setHidden(false);
  }, [pinned]);

  // Direction is measured from the last point where it changed, so slow trackpad
  // scrolling (many 1-3px steps) still counts as scrolling down.
  const anchor = useRef(0);
  useMotionValueEvent(scrollY, 'change', (y) => {
    setScrolled(y > 24);
    if (open || pinned || y < 160) {
      setHidden(false);
      anchor.current = y;
      return;
    }
    const delta = y - anchor.current;
    if (delta > 8) {
      setHidden(true);
      anchor.current = y;
    } else if (delta < -8) {
      setHidden(false);
      anchor.current = y;
    } else if (hidden ? y > anchor.current : y < anchor.current) {
      // Still moving the same way: keep the anchor at the extreme point.
      anchor.current = y;
    }
  });

  // Expose the state on <html> so sticky page bars (e.g. the home audience switch) can sit
  // under the header while it shows and move up when it hides.
  useEffect(() => {
    document.documentElement.dataset.header = hidden ? 'hidden' : 'shown';
  }, [hidden]);

  // Close the menu on navigation; lock page scroll while it is open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <motion.header
        className={`cc-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}
        initial={false}
        animate={{ y: hidden ? '-120%' : '0%' }}
        transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
        // Keyboard users tabbing into a hidden header bring it back.
        onFocusCapture={() => setHidden(false)}
      >
        <div className="container">
          <div className="cc-header__bar">
            <Link className="cc-header__logo" to="/" aria-label="ClanConnect home">
              {/* Sitewide masthead: always above the fold, so it is preloaded. */}
              <Img src={clanLogo} alt="ClanConnect" priority raw />
            </Link>

            <nav className="cc-header__nav" aria-label="Main">
              <ul>
                {NAV.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.to === '/'}>
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="cc-nav-active"
                              className="cc-header__active"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            />
                          )}
                          <span className="cc-header__label">{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="cc-header__actions">
              <Link className="cc-header__text-link" to={LOGIN_URL} target="_blank">
                Login
              </Link>
              <Link className="cc-header__text-link" to={SIGNUP_URL} target="_blank">
                Sign Up
              </Link>
            </div>

            {pinned && (
              <div className="cc-header__quick">
                {!(pathname || '').startsWith('/pricing') && (
                  <Link className="cc-header__quick-link" to="/pricing">
                    Pricing
                  </Link>
                )}
                <Link className="cc-header__cta request_demo_btn" to={DEMO_URL}>
                  <span className="cc-header__cta-long">Request a demo</span>
                  <span className="cc-header__cta-short">Demo</span>
                  <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              </div>
            )}

            {/* Phones and tablets: Sign Up stays in the bar (Login is in the menu). */}
            <Link className="cc-header__cta cc-header__signup" to={SIGNUP_URL} target="_blank">
              Sign Up
            </Link>

            <button
              type="button"
              className="cc-header__toggle"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="cc-mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>

          {/* Button style L: a tab hanging under the bar's right end. It stays peeking from
              the top of the screen when the header hides (see .cc-hang). */}
          {ctaVariant === 'l' && (
            <div className="cc-hang">
              {!(pathname || '').startsWith('/pricing') && (
                <>
                  <Link to="/pricing">
                    <i className="bi bi-tags" aria-hidden="true" /> Pricing
                  </Link>
                  <span className="cc-hang__sep" aria-hidden="true" />
                </>
              )}
              <Link className="request_demo_btn" to={DEMO_URL}>
                Request a demo <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="cc-mobile-menu"
            className="cc-menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
            animate={{
              clipPath: 'circle(150% at calc(100% - 44px) 44px)',
              transition: { duration: reduce ? 0 : 0.6, ease: EASE },
            }}
            exit={{
              clipPath: 'circle(0% at calc(100% - 44px) 44px)',
              transition: { duration: reduce ? 0 : 0.4, ease: EASE },
            }}
          >
            <motion.ul
              className="cc-menu__links"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }}
            >
              {NAV.map((item, i) => (
                <motion.li
                  key={item.to}
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
                  }}
                >
                  <NavLink to={item.to} end={item.to === '/'} onClick={() => setOpen(false)}>
                    <small>{String(i + 1).padStart(2, '0')}</small> {item.label}
                  </NavLink>
                </motion.li>
              ))}
            </motion.ul>
            <motion.div
              className="cc-menu__actions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.5, duration: 0.5 } }}
            >
              <Link className="cc-header__cta request_demo_btn" to={DEMO_URL}>
                Request a demo <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>
              <div>
                <Link to={LOGIN_URL} target="_blank">
                  Login
                </Link>
                <Link to={SIGNUP_URL} target="_blank">
                  Sign Up
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
