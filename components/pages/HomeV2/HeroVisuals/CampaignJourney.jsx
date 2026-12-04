'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationFrame, useInView, useReducedMotion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { useSiteLoaded } from '@/components/SiteLoader';
import { EASE } from '../motion';
import { useAudience } from '../audience';
import { HUB_ITEMS } from '../heroHub';
import { NOTES } from './live';

// The road (viewBox 0-100) and its four stops, zig-zagging up the visual.
const STOPS = [
  { x: 16, y: 82 },
  { x: 72, y: 66 },
  { x: 28, y: 42 },
  { x: 84, y: 20 },
];
const ROAD = 'M 16 82 C 44 86, 50 64, 72 66 C 98 68, 66 40, 28 42 C 0 44, 52 16, 84 20';
const HOLD = 1.5; // s at each stop
const LAST_HOLD = 2.2; // s at the last one (the celebration)
const TRAVEL = 1.1; // s between stops
const CYCLE = HOLD * 3 + LAST_HOLD + TRAVEL * 3;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Where we are in one cycle: road position 0..1 (as a fraction of each leg) and stop index. */
const at = (t, marks) => {
  let s = t;
  for (let k = 0; k < STOPS.length; k += 1) {
    const hold = k === STOPS.length - 1 ? LAST_HOLD : HOLD;
    if (s < hold) return { p: marks[k], stop: k };
    s -= hold;
    if (k === STOPS.length - 1) break;
    if (s < TRAVEL) return { p: marks[k] + (marks[k + 1] - marks[k]) * ease(s / TRAVEL), stop: -1, from: k };
    s -= TRAVEL;
  }
  return { p: 1, stop: STOPS.length - 1 };
};

/**
 * R, Campaign journey: a real campaign's creator travels a winding road through the four
 * workflow steps (the loader's notes: collab request, approval, live, payment; the creator
 * set on the creators view). At each stop its note pops up; at the end hearts and confetti
 * burst, then the next campaign sets off.
 */
const CampaignJourney = () => {
  const { audience } = useAudience();
  const notes = NOTES[audience] || NOTES.brands;
  const ref = useRef(null);
  const road = useRef(null);
  const trail = useRef(null);
  const token = useRef(null);
  const inView = useInView(ref);
  const loaded = useSiteLoaded();
  const reduce = useReducedMotion();

  const [marks, setMarks] = useState(null); // each stop's position along the road, 0..1
  const [stop, setStop] = useState(0);
  const [holding, setHolding] = useState(true); // false while travelling between stops
  const [run, setRun] = useState(0); // which campaign is on the road
  const clock = useRef({ t: 0, run: 0 });

  // Find each stop on the road once, so the token pauses exactly on it.
  useLayoutEffect(() => {
    const path = road.current;
    const len = path.getTotalLength();
    const found = STOPS.map(({ x, y }) => {
      let best = 0;
      let bestD = Infinity;
      for (let n = 0; n <= 400; n += 1) {
        const pt = path.getPointAtLength((len * n) / 400);
        const d = (pt.x - x) ** 2 + (pt.y - y) ** 2;
        if (d < bestD) [best, bestD] = [n / 400, d];
      }
      return best;
    });
    setMarks(found);
  }, []);

  useEffect(() => setStop(0), [audience]);

  const place = (p) => {
    const path = road.current;
    const pt = path.getPointAtLength(path.getTotalLength() * p);
    token.current.style.left = `${pt.x}%`;
    token.current.style.top = `${pt.y}%`;
    trail.current.style.strokeDashoffset = String(1 - p);
  };

  useAnimationFrame((_, delta) => {
    if (!marks) return;
    if (reduce || !loaded || !inView) {
      if (clock.current.t === 0) place(marks[0]);
      return;
    }
    const c = clock.current;
    c.t += Math.min(delta, 100) / 1000;
    if (c.t >= CYCLE) {
      c.t -= CYCLE;
      c.run += 1;
      setRun(c.run);
    }
    const now = at(c.t, marks);
    place(now.p);
    setStop(now.stop === -1 ? now.from : now.stop);
    setHolding(now.stop !== -1);
  });

  const item = HUB_ITEMS[run % HUB_ITEMS.length];

  return (
    <div ref={ref} className="hv2-lx hv2-cj" aria-hidden="true">
      <div className="hv2-cj__glow" />

      <svg className="hv2-cj__road" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="hv2-cj-grad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ec008c" />
            <stop offset="0.5" stopColor="#8b6fc4" />
            <stop offset="1" stopColor="#22a8e1" />
          </linearGradient>
        </defs>
        <path ref={road} className="hv2-cj__base" d={ROAD} />
        <path ref={trail} className="hv2-cj__trail" d={ROAD} pathLength="1" />
      </svg>

      {STOPS.map((s, k) => (
        <span
          key={k}
          className={`hv2-cj__stop${k < stop ? ' is-done' : ''}${k === stop ? ' is-here' : ''}`}
          style={{ left: `${s.x}%`, top: `${s.y}%`, '--c': notes[k].color }}
        >
          <i className={`bi ${k < stop ? 'bi-check-lg' : notes[k].icon}`} />
        </span>
      ))}

      {STOPS.map((s, k) => (
        <div
          key={`n${k}`}
          className={`hv2-cj__note hv2-cj__note--${s.x < 50 ? 'r' : 'l'}`}
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
        >
          <AnimatePresence>
            {k === stop && holding && (
              <motion.div
                key={`${run}-${k}-${audience}`}
                className="hv2-toast"
                initial={{ opacity: 0, y: 12, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <i className={`bi ${notes[k].icon}`} style={{ background: notes[k].color }} />
                {notes[k].text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {stop === STOPS.length - 1 && (
        <span key={run} className="hv2-cj__burst" style={{ left: `${STOPS[3].x}%`, top: `${STOPS[3].y}%` }}>
          {Array.from({ length: 12 }, (_, k) => (
            <i key={k} className={k % 3 ? 'hv2-cj__confetti' : 'bi bi-heart-fill'} style={{ '--k': k }} />
          ))}
        </span>
      )}

      <div ref={token} className="hv2-cj__token">
        <AnimatePresence initial={false}>
          <motion.span
            key={item.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(item.image, 90)} alt="" />
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="hv2-cj__badge">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...optimizedImg(item.logo, 70, { srcSet: item.logoSrcSet })} alt="" />
            </span>
            <small>{item.views} views</small>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CampaignJourney;
