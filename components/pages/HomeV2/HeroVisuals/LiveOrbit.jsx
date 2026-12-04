'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from '../motion';
import { useAudience } from '../audience';
import { HUB_ITEMS } from '../heroHub';
import { heroOrbit } from '../content';
import { CREATORS, NOTES, PLATFORM_ICON, useStep } from './live';

// Outer ring: creators and platform bubbles, alternating (as in the loader).
const OUTER = [
  { face: CREATORS[0] },
  { icon: 'instagram' },
  { face: CREATORS[1] },
  { icon: 'youtube' },
  { face: CREATORS[2] },
  { icon: 'facebook' },
  { face: CREATORS[3] },
  { icon: 'heart' },
  { face: CREATORS[4] },
  { icon: 'instagram' },
];
const SPOTS = ['tl', 'tr', 'br', 'bl'];
const HEARTS = 9;

/**
 * O, Live orbit: the page loader, grown into the hero. The ClanConnect logo pulses like a
 * "live" badge in the middle; creators and platform bubbles ride an outer ring, brand logos
 * ride an inner ring the other way, hearts stream up the side, and the workflow notes pop
 * up one at a time, going round the four corners.
 */
const LiveOrbit = () => {
  const { audience } = useAudience();
  const notes = NOTES[audience] || NOTES.brands;
  const [ref, i] = useStep(notes.length, 2600);
  const note = i < 0 ? null : notes[i];

  return (
    <div ref={ref} className="hv2-lx hv2-lo" aria-hidden="true">
      <div className="hv2-lo__glow" />

      <ul className="hv2-lo__ring hv2-lo__ring--outer">
        {OUTER.map((o, k) => (
          <li key={k} style={{ '--a': `${(360 / OUTER.length) * k}deg`, '--d': `${0.2 + k * 0.06}s` }}>
            <span className={`hv2-lx__bubble${o.icon ? ` hv2-lx__bubble--${o.icon}` : ''}`}>
              {o.face ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img {...optimizedImg(o.face, 72)} alt="" />
              ) : (
                <i className={`bi ${PLATFORM_ICON[o.icon]}`} />
              )}
            </span>
          </li>
        ))}
      </ul>

      <ul className="hv2-lo__ring hv2-lo__ring--inner">
        {HUB_ITEMS.map((it, k) => (
          <li key={it.id} style={{ '--a': `${(360 / HUB_ITEMS.length) * k + 22}deg`, '--d': `${0.5 + k * 0.06}s` }}>
            <span className="hv2-lo__brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...optimizedImg(it.logo, 80, { srcSet: it.logoSrcSet })} alt="" />
            </span>
          </li>
        ))}
      </ul>

      <div className="hv2-lo__core">
        <span className="hv2-lo__pulse" />
        <span className="hv2-lo__pulse hv2-lo__pulse--2" />
        <span className="hv2-lo__disc">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...optimizedImg(heroOrbit.logo, 200)} alt="" fetchPriority="high" />
        </span>
      </div>

      <div className="hv2-lx__hearts">
        {Array.from({ length: HEARTS }, (_, k) => (
          <i key={k} className="bi bi-heart-fill" style={{ '--k': k }} />
        ))}
      </div>

      {SPOTS.map((spot, k) => (
        <div key={spot} className={`hv2-lo__spot hv2-lo__spot--${spot}`}>
          <AnimatePresence>
            {note && i % SPOTS.length === k && (
              <motion.div
                key={note.text}
                className="hv2-toast"
                initial={{ opacity: 0, y: 16, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <i className={`bi ${note.icon}`} style={{ background: note.color }} />
                {note.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
};

export default LiveOrbit;
