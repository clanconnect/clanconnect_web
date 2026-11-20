'use client';
import { useEffect, useRef } from 'react';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

const R = 41; // sphere radius, % of the visual
const TILT = 0.38; // radians, so the spin reads as 3D
const SPEED = (2 * Math.PI) / 34; // one turn every 34s

// Evenly spread points on a sphere (Fibonacci lattice).
const POINTS = HUB_ITEMS.map((_, i, all) => {
  const y = 1 - ((i + 0.5) / all.length) * 2;
  const r = Math.sqrt(1 - y * y);
  const t = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(t) * r, y, Math.sin(t) * r];
});

/**
 * J, Logo globe: the logos sit on a slowly turning 3D sphere around the ClanConnect disc,
 * passing in front of it (bigger) and behind it (smaller, dimmer).
 * Positions are written to the DOM each frame, so React doesn't re-render per frame.
 */
const LogoGlobe = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];
  const root = useRef(null);
  const paused = useRef(false);
  paused.current = active != null;

  useEffect(() => {
    const chips = [...root.current.querySelectorAll('.hv2-tilt__chip')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0.6;
    let last = 0;
    let raf = 0;
    let visible = true;

    const place = () => {
      const [ca, sa, ct, st] = [Math.cos(angle), Math.sin(angle), Math.cos(TILT), Math.sin(TILT)];
      chips.forEach((el, i) => {
        const [x, y, z] = POINTS[i];
        const x1 = x * ca + z * sa; // spin around the vertical axis
        const z1 = -x * sa + z * ca;
        const y2 = y * ct - z1 * st; // then tip it towards the viewer
        const z2 = y * st + z1 * ct;
        el.style.left = `${50 + x1 * R}%`;
        el.style.top = `${50 + y2 * R}%`;
        el.style.setProperty('--hv2-depth', (z2 + 1) / 2);
        el.style.zIndex = z2 > -0.1 ? 4 : 1; // the disc sits at z 2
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
    <div ref={root} className={`hv2-hub hv2-hub--globe${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-hero__blob" aria-hidden="true" />
      <svg className="hv2-globe__lines" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={R} />
        <ellipse cx="50" cy="50" rx={R} ry={R * 0.37} />
        <ellipse cx="50" cy="50" rx={R * 0.45} ry={R} />
      </svg>

      <div className="hv2-hub__core" aria-live="polite">
        <CenterSwap item={item}>
          {(it) => (
            <Link to={it.href} className="hv2-hub__caption">
              <strong>{it.brand}</strong>
              <span>
                {it.views} views <i className="bi bi-arrow-right" aria-hidden="true" />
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

export default LogoGlobe;
