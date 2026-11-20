'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SCENES } from './loader/Scenes';

/**
 * First-load loader: an influencer-marketing scene around the ClanConnect logo.
 *
 * - The scene (components/loader/Scenes.jsx; pick one with LOADER_VARIANT) is pure
 *   CSS animation, so it is moving from first paint, before any JavaScript arrives.
 * - GSAP drives the 0→100 counter and progress line, then the exit: the scene
 *   scatters, the logo pulses, and the screen splits open like a curtain.
 * - Progress follows the real page: it creeps toward 90% while images load and
 *   only reaches 100% after the window `load` event.
 * - Fires `cc:loaded` as the curtain opens, so the hero can start its entrance
 *   (see useSiteLoaded). Runs on full page loads only, not on client navigation,
 *   and is shorter on repeat loads in the same browser session.
 * - Fails safe: a CSS animation hides the overlay after 8s even if JS never runs.
 */

const MIN_MS_FIRST = 1900; // first visit: long enough for the scene to play out
const MIN_MS_REPEAT = 700; // later reloads in the session: just a quick flash
const MAX_MS = 6000; // never hold the page hostage
const SEEN_KEY = 'cc-loader-seen';

/** Which scene the live site uses (see components/loader/Scenes.jsx). */
export const LOADER_VARIANT = 'orbit';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** True once the loader has opened (or immediately if it never ran). */
export const useSiteLoaded = () => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (window.__ccLoaded) {
      setLoaded(true);
      return undefined;
    }
    const on = () => setLoaded(true);
    window.addEventListener('cc:loaded', on);
    return () => window.removeEventListener('cc:loaded', on);
  }, []);
  return loaded;
};

const SiteLoader = ({ variant = LOADER_VARIANT }) => {
  const root = useRef(null);
  const [gone, setGone] = useState(false);
  const Scene = SCENES[variant] || SCENES.orbit;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const html = document.documentElement;
    html.style.overflow = 'hidden';

    let minMs = MIN_MS_FIRST;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) minMs = MIN_MS_REPEAT;
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* storage blocked: just use the first-visit timing */
    }

    const announce = () => {
      if (window.__ccLoaded) return;
      window.__ccLoaded = true;
      window.dispatchEvent(new Event('cc:loaded'));
    };
    const finish = () => {
      html.style.overflow = '';
      announce();
      setGone(true);
    };

    // --- progress ---------------------------------------------------------
    const progress = { value: 0 };
    let pageLoaded = document.readyState === 'complete';
    const onLoad = () => {
      pageLoaded = true;
    };
    window.addEventListener('load', onLoad);

    const imgs = Array.from(document.images);
    const assetRatio = () => (imgs.length ? imgs.filter((i) => i.complete).length / imgs.length : 1);

    const counter = q('.cc-loader__count')[0];
    const bar = q('.cc-loader__bar span')[0];
    let exiting = false;

    const tick = () => {
      const elapsed = performance.now() - start;
      const target =
        pageLoaded || elapsed > MAX_MS ? 100 : Math.min(90, 35 * assetRatio() + 55 * Math.min(1, elapsed / 2500));
      progress.value += (target - progress.value) * (target === 100 ? 0.16 : 0.06);
      if (target === 100 && progress.value > 99.4) progress.value = 100;

      counter.textContent = String(Math.round(progress.value));
      el.style.setProperty('--p', progress.value.toFixed(1));
      bar.style.transform = `scaleX(${progress.value / 100})`;

      if (!exiting && progress.value === 100 && elapsed >= minMs) {
        exiting = true;
        gsap.ticker.remove(tick);
        exit();
      }
    };

    // --- exit -------------------------------------------------------------
    const exit = () => {
      if (reduce) {
        announce();
        gsap.to(el, { opacity: 0, duration: 0.4, onComplete: finish });
        return;
      }
      gsap
        .timeline({ onComplete: finish })
        // Small pieces pop out, larger groups fade up (each scene tags its own).
        .to(q('.cc-loader__fx'), {
          scale: 0,
          opacity: 0,
          duration: 0.45,
          ease: 'back.in(2)',
          stagger: { each: 0.025, from: 'random' },
        })
        .to(q('.cc-loader__fade, .cc-loader__meta, .cc-loader__bar'), { y: -20, opacity: 0, duration: 0.4, ease: 'power2.in' }, '<')
        // The logo gives one "like" pulse, then lifts away.
        .to(q('.cc-loader__logo'), { scale: 1.12, duration: 0.25, ease: 'power2.out' }, '-=0.15')
        .to(q('.cc-loader__logo'), { scale: 0.85, y: -30, opacity: 0, duration: 0.45, ease: 'power3.in' })
        // The hero starts animating as the curtain begins to open.
        .add(announce, '-=0.15')
        .to(q('.cc-loader__panel--top'), { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '-=0.15')
        .to(q('.cc-loader__panel--bottom'), { yPercent: 100, duration: 1, ease: 'power4.inOut' }, '<');
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('load', onLoad);
      html.style.overflow = '';
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className={`cc-loader cc-loader--${variant}`}
      role="status"
      aria-live="polite"
      aria-label="Loading ClanConnect"
    >
      <div className="cc-loader__panel cc-loader__panel--top" />
      <div className="cc-loader__panel cc-loader__panel--bottom" />

      <div className="cc-loader__scene" aria-hidden="true">
        <Scene />
      </div>

      <div className="cc-loader__meta" aria-hidden="true">
        <span className="cc-loader__count">0</span>
        <span className="cc-loader__tagline">Connecting creators &amp; brands</span>
      </div>
      <div className="cc-loader__bar" aria-hidden="true">
        <span />
      </div>
    </div>
  );
};

export default SiteLoader;
