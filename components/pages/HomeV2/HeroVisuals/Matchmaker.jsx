'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from '../motion';
import { HUB_ITEMS } from '../heroHub';
import { heroOrbit } from '../content';
import { useStep } from './live';

// Four real campaigns: the creator from each one on the left, its brand on the right,
// the brands shuffled so the links cross through the middle.
const PAIRS = HUB_ITEMS.slice(0, 4);
const BRAND_ROW = [2, 0, 3, 1]; // row on the right for PAIRS[k]'s brand
const ROWS = [16, 38, 60, 82]; // y, in % of the visual
const LEFT_X = [19, 11, 11, 19]; // a gentle arc
const RIGHT_X = [81, 89, 89, 81];
const C = { x: 50, y: 46 }; // the ClanConnect logo

const toCore = (x, y) => `M ${x} ${y} C ${x + 18} ${y}, ${C.x - 20} ${C.y}, ${C.x} ${C.y}`;
const fromCore = (x, y) => `M ${C.x} ${C.y} C ${C.x + 20} ${C.y}, ${x - 18} ${y}, ${x} ${y}`;
const brandAt = (k) => ({ x: RIGHT_X[BRAND_ROW[k]], y: ROWS[BRAND_ROW[k]] });

/**
 * P, Matchmaker: "Connecting brands. Empowering creators.", shown literally. Creators from
 * real campaigns on the left, the brands they worked with on the right, ClanConnect in the
 * middle. One pair at a time, a beam draws from the creator through the logo to the brand,
 * both light up, hearts burst, and a card names the campaign and its real views.
 */
const Matchmaker = () => {
  const [ref, i] = useStep(PAIRS.length, 3200, 700);
  const pair = i < 0 ? null : PAIRS[i];

  return (
    <div ref={ref} className="hv2-lx hv2-mm" aria-hidden="true">
      <div className="hv2-mm__glow" />

      <svg className="hv2-mm__lines" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="hv2-mm-grad" x1="0" x2="1">
            <stop offset="0" stopColor="#ec008c" />
            <stop offset="0.5" stopColor="#8b6fc4" />
            <stop offset="1" stopColor="#22a8e1" />
          </linearGradient>
        </defs>
        {PAIRS.map((p, k) => (
          <g key={p.id}>
            <path className="hv2-mm__path" d={toCore(LEFT_X[k], ROWS[k])} />
            <path className="hv2-mm__path" d={fromCore(brandAt(k).x, brandAt(k).y)} />
          </g>
        ))}
        {pair && (
          <g key={i} className="hv2-mm__live">
            <motion.path
              d={toCore(LEFT_X[i], ROWS[i])}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeIn' }}
            />
            <motion.path
              d={fromCore(brandAt(i).x, brandAt(i).y)}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, delay: 0.6, ease: 'easeOut' }}
            />
          </g>
        )}
      </svg>

      {PAIRS.map((p, k) => (
        <span
          key={`c${p.id}`}
          className={`hv2-mm__node hv2-mm__node--creator${i === k ? ' is-on' : ''}`}
          style={{ left: `${LEFT_X[k]}%`, top: `${ROWS[k]}%`, '--d': `${0.1 + k * 0.08}s` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...optimizedImg(p.image, 90)} alt="" />
        </span>
      ))}
      {PAIRS.map((p, k) => (
        <span
          key={`b${p.id}`}
          className={`hv2-mm__node hv2-mm__node--brand${i === k ? ' is-on' : ''}`}
          style={{ left: `${brandAt(k).x}%`, top: `${brandAt(k).y}%`, '--d': `${0.3 + k * 0.08}s` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...optimizedImg(p.logo, 80, { srcSet: p.logoSrcSet })} alt="" />
        </span>
      ))}

      <div className="hv2-mm__core" style={{ left: `${C.x}%`, top: `${C.y}%` }}>
        {pair && <span key={i} className="hv2-mm__ping" />}
        <span className="hv2-mm__disc">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...optimizedImg(heroOrbit.logo, 200)} alt="" fetchPriority="high" />
        </span>
        {pair && (
          <span key={`h${i}`} className="hv2-mm__burst">
            {Array.from({ length: 6 }, (_, k) => (
              <i key={k} className="bi bi-heart-fill" style={{ '--k': k }} />
            ))}
          </span>
        )}
      </div>

      <div className="hv2-mm__card">
        <AnimatePresence mode="wait">
          {pair && (
            <motion.div
              key={pair.id}
              initial={{ opacity: 0, y: 14, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.9 }}
              className="hv2-mm__match"
            >
              <span className="hv2-mm__match-faces">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(pair.image, 60)} alt="" />
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(pair.logo, 60, { srcSet: pair.logoSrcSet })} alt="" />
                </span>
              </span>
              <span>
                <strong>
                  <i className="bi bi-stars" /> Matched with {pair.brand}
                </strong>
                <small>{pair.views} views</small>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Matchmaker;
