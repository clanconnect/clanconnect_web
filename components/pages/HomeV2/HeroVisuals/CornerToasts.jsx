'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useSiteLoaded } from '@/components/SiteLoader';
import { EASE } from '../motion';
import StatsCard from './StatsCard';
import { useAudience } from '../audience';

// The platform's own workflow steps, no made-up numbers, alternating between two corners.
// Brands: the same notes as the page loader (components/loader/Scenes.jsx).
// Creators: the creator's side of a campaign, from the creator hero copy (invites, briefs,
// approvals, getting paid).
const NOTES = {
  brands: [
    { icon: 'bi-person-plus-fill', text: 'New collab request', color: '#8b5cf6', spot: 'tl' },
    { icon: 'bi-check-circle-fill', text: 'Content approved', color: '#22b573', spot: 'br' },
    { icon: 'bi-broadcast', text: 'Campaign is live', color: '#ff4f6d', spot: 'tl' },
    { icon: 'bi-wallet-fill', text: 'Payment received', color: '#f5a623', spot: 'br' },
  ],
  creators: [
    { icon: 'bi-envelope-heart-fill', text: 'Brand invite received', color: '#8b5cf6', spot: 'tl' },
    { icon: 'bi-file-earmark-text-fill', text: 'New brief ready', color: '#1592e0', spot: 'br' },
    { icon: 'bi-send-check-fill', text: 'Content approved', color: '#22b573', spot: 'tl' },
    { icon: 'bi-cash-coin', text: 'Payment credited', color: '#f5a623', spot: 'br' },
  ],
};

const STEP_MS = 2800;

// Rising reactions beside the orbit, like the loader's live-stream hearts: hearts mixed with
// platform and like bubbles. Each has its own delay, drift and size (CSS vars).
const RISE = [
  { kind: 'heart', color: '#ff4f9a', size: 18 },
  { kind: 'instagram' },
  { kind: 'heart', color: '#1592e0', size: 22 },
  { kind: 'like' },
  { kind: 'heart', color: '#8b5cf6', size: 16 },
  { kind: 'youtube' },
  { kind: 'heart', color: '#ff4f9a', size: 24 },
  { kind: 'heart', color: '#1592e0', size: 17 },
];
const RISE_ICON = { heart: 'bi-heart-fill', instagram: 'bi-instagram', youtube: 'bi-youtube', like: 'bi-hand-thumbs-up-fill' };

/**
 * N, Corner toasts: the live Stats card hero with workflow notifications (a brand set and a
 * creator set, following the audience switch) popping up one at a time in the empty corners
 * outside the orbit (top-left, then bottom-right), so they never cover the brand logos, plus
 * hearts and platform bubbles rising beside the orbit where there is room. The toasts start
 * once the loader opens, cycle only while on screen, and hide while a brand's stats show.
 */
const CornerToasts = () => {
  const loaded = useSiteLoaded();
  const { audience } = useAudience();
  const notes = NOTES[audience] || NOTES.brands;
  const ref = useRef(null);
  const inView = useInView(ref);
  const [i, setI] = useState(-1); // -1: nothing yet, so the first one pops in

  // Switching audience starts that audience's set from the first note.
  useEffect(() => setI(-1), [audience]);

  useEffect(() => {
    if (!loaded || !inView) return undefined;
    const first = setTimeout(() => setI((n) => (n < 0 ? 0 : n)), 600);
    const t = setInterval(() => setI((n) => (n + 1) % notes.length), STEP_MS);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [loaded, inView, notes]);

  const note = i < 0 ? null : notes[i];

  return (
    <StatsCard>
      <div className="hv2-rise" aria-hidden="true">
        {RISE.map((r, k) => (
          <i
            key={k}
            className={`bi ${RISE_ICON[r.kind]} hv2-rise__item hv2-rise__item--${r.kind}`}
            style={{ '--k': k, '--c': r.color, '--s': r.size && `${r.size}px` }}
          />
        ))}
      </div>
      <div ref={ref} className="hv2-toasts" aria-hidden="true">
        {['tl', 'br'].map((spot) => (
          <div key={spot} className={`hv2-toasts__spot hv2-toasts__spot--${spot}`}>
            <AnimatePresence>
              {note?.spot === spot && (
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
    </StatsCard>
  );
};

export default CornerToasts;
