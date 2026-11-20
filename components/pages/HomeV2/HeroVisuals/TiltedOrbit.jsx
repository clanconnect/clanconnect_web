'use client';
import { useEffect, useRef } from 'react';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

// Ellipse, as % of the visual: wide and flat, then tilted like a planet's ring.
const RX = 47;
const RY = 23;
const TILT = (-12 * Math.PI) / 180;
const SPEED = (2 * Math.PI) / 30; // one lap every 30s

/**
 * B, Tilted orbit: logos travel a tilted 3D ring around a portrait card, passing behind
 * it (smaller, dimmer) and in front of it (bigger). The card holds the ClanConnect logo
 * until a logo is hovered or tapped, then shows that campaign with a caption bar.
 * Positions are set straight on the DOM each frame, so React doesn't re-render per frame.
 */
const TiltedOrbit = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];
  const root = useRef(null);
  const paused = useRef(false);
  paused.current = active != null;

  useEffect(() => {
    const chips = [...root.current.querySelectorAll('.hv2-tilt__chip')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0.4;
    let last = 0;
    let raf = 0;
    let visible = true;

    const place = () => {
      chips.forEach((el, i) => {
        const t = angle + (i * 2 * Math.PI) / chips.length;
        const x = Math.cos(t) * RX;
        const y = Math.sin(t) * RY;
        const depth = Math.sin(t); // -1 at the back, 1 at the front
        const sx = x * Math.cos(TILT) - y * Math.sin(TILT);
        const sy = x * Math.sin(TILT) + y * Math.cos(TILT);
        el.style.left = `${50 + sx}%`;
        el.style.top = `${50 + sy}%`;
        el.style.setProperty('--hv2-depth', (depth + 1) / 2);
        el.style.zIndex = depth > -0.15 ? 4 : 1; // the card sits at z 2
      });
    };

    const tick = (now) => {
      if (last && !paused.current) angle += SPEED * Math.min((now - last) / 1000, 0.05);
      last = now;
      place();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    place();
    if (still) return undefined;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    });
    io.observe(root.current);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <div ref={root} className={`hv2-hub hv2-hub--tilt${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-tilt__glow" aria-hidden="true" />
      <svg className="hv2-tilt__ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="50" cy="50" rx={RX} ry={RY} transform="rotate(-12 50 50)" />
      </svg>

      <div className="hv2-tilt__card" aria-live="polite">
        <CenterSwap item={item}>
          {(it) => (
            <Link to={it.href} className="hv2-tilt__bar">
              <span>
                <strong>{it.views}</strong> views
                <small>{it.brand} case study</small>
              </span>
              <span className="hv2-tilt__go" aria-hidden="true">
                <i className="bi bi-arrow-right" />
              </span>
            </Link>
          )}
        </CenterSwap>
      </div>

      <ul className="hv2-tilt__list" aria-label="Brands we have run campaigns for">
        {HUB_ITEMS.map((it, i) => (
          <li key={it.id} className="hv2-tilt__chip">
            <button className={`hv2-hub__brand${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <BrandLogo item={it} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TiltedOrbit;
