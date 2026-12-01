/**
 * Loader scenes. Each one is markup + CSS only (see the loader section of
 * _site-chrome.scss), so it animates from first paint, before JavaScript runs.
 *
 * Rule: an element animated by CSS keyframes must not also be a GSAP target (a CSS
 * animation's transform/opacity wins over GSAP's inline styles), hence the nesting.
 *
 * Shared hooks used by SiteLoader's GSAP exit:
 *   .cc-loader__logo  the logo wrapper (pulses, then lifts away)
 *   .cc-loader__fx    small pieces that pop out (innermost elements, no CSS animation on them)
 *   .cc-loader__fade  larger groups that fade up and out
 * Progress is exposed to CSS as --p (0-100) on the loader root.
 */

import { optimizedImg } from '@/components/ui/Img';

const LOGO = '/assets/images/clan-logo-lg.png';
const AV = '/assets/images/testimonial-img';

// Real creators from the site's testimonials.
const CREATORS = [
  { name: 'anitapratapsingh', src: `${AV}/anita-pratap-singh.png` },
  { name: 'ridtiwari', src: `${AV}/ridhiema-tiwari.png` },
  { name: 'FragranceJam', src: `${AV}/fragrance-jam.png` },
  { name: 'komalnirula', src: `${AV}/komal-nirula.png` },
  { name: 'pepe_mingg', src: `${AV}/pepe-ming.png` },
];

const Logo = ({ pulse = true }) => (
  <div className="cc-loader__logo">
    {pulse && <span className="cc-loader__pulse" />}
    {/* The intro animation is on the img, so GSAP can own the wrapper's transform. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img {...optimizedImg(LOGO, 280)} alt="" fetchPriority="high" />
  </div>
);

const Hearts = ({ count = 9 }) => (
  <div className="cc-loader__hearts cc-loader__fade">
    {Array.from({ length: count }, (_, i) => (
      <i key={i} className={`bi bi-heart-fill cc-loader__heart cc-loader__heart--${i}`} />
    ))}
  </div>
);

/* ------------------------------------------------------------------ A. Orbit */
const ORBIT = [
  { kind: 'face', src: CREATORS[0].src },
  { kind: 'icon', icon: 'bi-instagram' },
  { kind: 'face', src: CREATORS[1].src },
  { kind: 'icon', icon: 'bi-youtube' },
  { kind: 'face', src: CREATORS[2].src },
  { kind: 'icon', icon: 'bi-facebook' },
  { kind: 'face', src: CREATORS[3].src },
  { kind: 'icon', icon: 'bi-heart-fill' },
];
// The platform's own workflow, as notifications (no made-up numbers).
const NOTES = [
  { icon: 'bi-person-plus-fill', text: 'New collab request', pos: 'tl' },
  { icon: 'bi-check-circle-fill', text: 'Content approved', pos: 'tr' },
  { icon: 'bi-broadcast', text: 'Campaign is live', pos: 'bl' },
  { icon: 'bi-wallet-fill', text: 'Payment received', pos: 'br' },
];

export const OrbitScene = () => (
  <>
    <Hearts />
    <div className="cc-loader__stage">
      {/* The ring spins; each item counter-spins so faces stay upright. */}
      <div className="cc-loader__orbit cc-loader__fade">
        {ORBIT.map((o, i) => (
          <div key={i} className="cc-loader__orbit-item" style={{ '--a': `${(360 / ORBIT.length) * i}deg`, '--d': `${0.15 + i * 0.07}s` }}>
            <div className="cc-loader__upright">
              <div className="cc-loader__pop">
                <div className={`cc-loader__bubble cc-loader__bubble--${o.kind} cc-loader__fx`}>
                  {o.kind === 'face' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...optimizedImg(o.src, 72)} alt="" />
                  ) : (
                    <i className={`bi ${o.icon}`} />
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Logo />
      <div className="cc-loader__notes cc-loader__fade">
        {NOTES.map((n, i) => (
          <div key={n.text} className={`cc-loader__note cc-loader__note--${n.pos}`} style={{ '--d': `${0.5 + i * 0.3}s` }}>
            <i className={`bi ${n.icon}`} />
            {n.text}
          </div>
        ))}
      </div>
    </div>
  </>
);

export const SCENES = {
  orbit: OrbitScene,
};
