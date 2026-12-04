'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from '../motion';
import { useAudience } from '../audience';
import { HUB_ITEMS } from '../heroHub';
import { heroOrbit } from '../content';
import { NOTES, PLATFORM_ICON, useStep } from './live';

const STEP_MS = 3000;
const FLOATERS = [
  { icon: 'instagram', spot: 'a' },
  { icon: 'youtube', spot: 'b' },
  { icon: 'like', spot: 'c' },
  { icon: 'facebook', spot: 'd' },
];
const HEARTS = 10;

/**
 * Q, Live stream: a phone in the middle plays the real campaigns one after another, like an
 * Instagram live (Ken Burns still, LIVE badge, "Paid partnership" with the brand, its real
 * views), with hearts streaming up the screen. Platform bubbles float round the phone and the
 * workflow notes pop up beside it, left then right.
 */
const LiveStream = () => {
  const { audience } = useAudience();
  const notes = NOTES[audience] || NOTES.brands;
  const [ref, i] = useStep(HUB_ITEMS.length * notes.length, STEP_MS, 300);
  const item = HUB_ITEMS[Math.max(0, i) % HUB_ITEMS.length];
  const note = i < 0 ? null : notes[i % notes.length];

  return (
    <div ref={ref} className="hv2-lx hv2-ls" aria-hidden="true">
      <div className="hv2-ls__glow" />

      {FLOATERS.map((f) => (
        <span key={f.spot} className={`hv2-ls__float hv2-ls__float--${f.spot}`}>
          <span className={`hv2-lx__bubble hv2-lx__bubble--${f.icon}`}>
            <i className={`bi ${PLATFORM_ICON[f.icon]}`} />
          </span>
        </span>
      ))}

      <div className="hv2-ls__phone">
        <div className="hv2-ls__screen">
          <AnimatePresence initial={false}>
            <motion.div
              key={item.id}
              className="hv2-ls__shot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...optimizedImg(item.image, 320)} alt="" />
            </motion.div>
          </AnimatePresence>

          <div className="hv2-ls__top">
            <span className="hv2-ls__live">
              <i /> LIVE
            </span>
            <span className="hv2-ls__cc">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...optimizedImg(heroOrbit.logo, 90)} alt="" />
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={item.id}
              className="hv2-ls__tag"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <span className="hv2-ls__brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(item.logo, 60, { srcSet: item.logoSrcSet })} alt="" />
              </span>
              <span>
                <strong>{item.brand}</strong>
                <small>Paid partnership</small>
              </span>
              <em>
                <i className="bi bi-eye-fill" /> {item.views}
              </em>
            </motion.div>
          </AnimatePresence>

          <div className="hv2-ls__hearts">
            {Array.from({ length: HEARTS }, (_, k) => (
              <i key={k} className="bi bi-heart-fill" style={{ '--k': k }} />
            ))}
          </div>
        </div>
      </div>

      {['l', 'r'].map((side, k) => (
        <div key={side} className={`hv2-ls__spot hv2-ls__spot--${side}`}>
          <AnimatePresence>
            {note && i % 2 === k && (
              <motion.div
                key={`${note.text}${i}`}
                className="hv2-toast"
                initial={{ opacity: 0, x: side === 'l' ? 20 : -20, scale: 0.85 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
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

export default LiveStream;
