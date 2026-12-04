'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from './motion';
import { HUB_ITEMS } from './heroHub';
import { heroOrbit } from './content';
import { CREATORS, useStep } from './HeroVisuals/live';

// Phone heroes with no big static title (Hero.jsx). D (ConnectScene) is live on phones; the rest are backups (?mt=). The real <h1> stays in the
// page, visually hidden on phones, so search engines and screen readers still get it.
// Everything here is decorative (aria-hidden).

const FACES = [...CREATORS, ...HUB_ITEMS.slice(0, 3).map((i) => i.image)];

/** A: the tagline as a small chip that sits on the bottom edge of the visual. */
export const TagChip = ({ audience, words }) => {
  const [ref, i] = useStep(words.length * 1000, 2400, 600);
  const w = words[Math.max(0, i) % words.length];
  return (
    <div ref={ref} className="hv2-mt-chip" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...optimizedImg(heroOrbit.logo, 60)} alt="" />
      {audience === 'creators' ? (
        <span>
          Grow &amp; earn with{' '}
          <span className="hv2-mt-chip__mask">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.b key={w} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.35, ease: EASE }}>
                {w}
              </motion.b>
            </AnimatePresence>
          </span>
        </span>
      ) : (
        <span>
          Connecting <b>brands</b>. Empowering <b>creators</b>.
        </span>
      )}
    </div>
  );
};

/** B: two moving rails, brands one way and creators the other, joined by the logo. */
export const Rails = ({ audience }) => {
  const brands = (
    <div className="hv2-mt-rail hv2-mt-rail--brands">
      <span className="hv2-mt-rail__label">
        <i className="bi bi-briefcase-fill" /> Brands
      </span>
      <div className="hv2-mt-rail__track">
        <div className="hv2-mt-rail__run">
          {[0, 1].map((c) =>
            HUB_ITEMS.map((it) => (
              <span key={`${c}${it.id}`} className="hv2-mt-rail__logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(it.logo, 80, { srcSet: it.logoSrcSet })} alt="" />
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
  const creators = (
    <div className="hv2-mt-rail hv2-mt-rail--creators">
      <span className="hv2-mt-rail__label">
        <i className="bi bi-camera-reels-fill" /> Creators
      </span>
      <div className="hv2-mt-rail__track">
        <div className="hv2-mt-rail__run">
          {[0, 1].map((c) =>
            FACES.map((f) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`${c}${f}`} {...optimizedImg(f, 64)} alt="" className="hv2-mt-rail__face" />
            ))
          )}
        </div>
      </div>
    </div>
  );
  return (
    <div className="hv2-mt-rails" aria-hidden="true">
      {audience === 'creators' ? creators : brands}
      <div className="hv2-mt-rails__hub">
        <span className="hv2-mt-rails__beam" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(heroOrbit.logo, 80)} alt="" />
        <span className="hv2-mt-rails__beam" />
      </div>
      {audience === 'creators' ? brands : creators}
    </div>
  );
};

/** C: the headline's words as floating bubbles, with logos and faces mixed in. */
const BUBBLES = {
  brands: [
    { word: 'Connecting', tone: 'ink' },
    { logos: true },
    { word: 'Brands', tone: 'blue' },
    { word: 'Empowering', tone: 'ink' },
    { faces: true },
    { word: 'Creators', tone: 'pink' },
  ],
  creators: [
    { word: 'Grow', tone: 'ink' },
    { faces: true },
    { word: '& Earn', tone: 'pink' },
    { word: 'Brand deals', icon: 'bi-megaphone-fill', tone: 'purple' },
    { word: 'Affiliate', icon: 'bi-link-45deg', tone: 'blue' },
    { word: 'Automation', icon: 'bi-lightning-charge-fill', tone: 'ink' },
  ],
};
export const Bubbles = ({ audience }) => {
  const [ref, i] = useStep(HUB_ITEMS.length * 100, 1800, 800);
  const logo = HUB_ITEMS[Math.max(0, i) % HUB_ITEMS.length];
  return (
    <div ref={ref} className="hv2-mt-bubbles" aria-hidden="true">
      {(BUBBLES[audience] || BUBBLES.brands).map((b, k) => (
        <span key={k} className={`hv2-mt-bubble hv2-mt-bubble--${b.tone || 'plain'}`} style={{ '--k': k }}>
          {b.icon && <i className={`bi ${b.icon}`} />}
          {b.word}
          {b.logos && (
            <span className="hv2-mt-bubble__logo">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={logo.id} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(logo.logo, 80, { srcSet: logo.logoSrcSet })} alt="" />
                </motion.span>
              </AnimatePresence>
            </span>
          )}
          {b.faces && (
            <span className="hv2-mt-bubble__faces">
              {CREATORS.slice(0, 4).map((f) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={f} {...optimizedImg(f, 48)} alt="" />
              ))}
            </span>
          )}
        </span>
      ))}
    </div>
  );
};

/**
 * D: the connection, acted out. Brands ride a rail at the top, creators a rail at the
 * bottom (opposite ways), ClanConnect sits between them. Every few seconds a real campaign
 * pair lifts out: its brand logo drops and its creator rises along glowing beams into the
 * logo, which pulses, hearts burst, and a card pairs them with the campaign's real views.
 */
const PAIR_MS = 3000;
const H = 330; // scene height, px
const Y = { brands: 40, hub: 150, creators: H - 40 };
const STARTS = [
  [22, 74],
  [70, 30],
  [38, 82],
  [80, 20],
  [28, 64],
  [62, 40],
]; // [brand x %, creator x %]

export const ConnectScene = () => {
  const [ref, i] = useStep(HUB_ITEMS.length * 100, PAIR_MS, 900);
  const k = Math.max(0, i);
  const item = HUB_ITEMS[k % HUB_ITEMS.length];
  const [bx, cx] = STARTS[k % STARTS.length];
  const on = i >= 0;

  return (
    <div ref={ref} className="hv2-mt-connect" style={{ height: H }} aria-hidden="true">
      <div className="hv2-mt-connect__glow" />

      {/* the two rails, reusing B's pieces */}
      <div className="hv2-mt-connect__rail hv2-mt-rail hv2-mt-rail--brands" style={{ top: Y.brands }}>
        <div className="hv2-mt-rail__track">
          <div className="hv2-mt-rail__run">
            {[0, 1].map((c) =>
              HUB_ITEMS.map((it) => (
                <span key={`${c}${it.id}`} className="hv2-mt-rail__logo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(it.logo, 80, { srcSet: it.logoSrcSet })} alt="" />
                </span>
              ))
            )}
          </div>
        </div>
      </div>
      <div className="hv2-mt-connect__rail hv2-mt-rail hv2-mt-rail--creators" style={{ top: Y.creators }}>
        <div className="hv2-mt-rail__track">
          <div className="hv2-mt-rail__run">
            {[0, 1].map((c) =>
              FACES.map((f) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`${c}${f}`} {...optimizedImg(f, 64)} alt="" className="hv2-mt-rail__face" />
              ))
            )}
          </div>
        </div>
      </div>

      {/* beams from where this pair starts into the hub */}
      <svg className="hv2-mt-connect__beams" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="hv2-mt-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22a8e1" />
            <stop offset="0.5" stopColor="#8b6fc4" />
            <stop offset="1" stopColor="#ec008c" />
          </linearGradient>
        </defs>
        {on && (
          <g key={k}>
            <motion.path
              d={`M ${bx} ${Y.brands + 22} C ${bx} ${Y.hub - 40}, 50 ${Y.hub - 70}, 50 ${Y.hub}`}
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.6, 1], ease: 'easeOut' }}
            />
            <motion.path
              d={`M ${cx} ${Y.creators - 26} C ${cx} ${Y.hub + 40}, 50 ${Y.hub + 70}, 50 ${Y.hub}`}
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.6, 1], ease: 'easeOut' }}
            />
          </g>
        )}
      </svg>

      {/* the pair flying in */}
      {on && (
        <>
          <motion.span
            key={`b${k}`}
            className="hv2-mt-connect__fly hv2-mt-rail__logo"
            initial={{ left: `${bx}%`, top: Y.brands, scale: 1.15, opacity: 0 }}
            animate={{ left: '50%', top: Y.hub, scale: 0.5, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1, ease: [0.6, 0, 0.3, 1], opacity: { times: [0, 0.1, 0.8, 1], duration: 1 } }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(item.logo, 80, { srcSet: item.logoSrcSet })} alt="" />
          </motion.span>
          <motion.span
            key={`c${k}`}
            className="hv2-mt-connect__fly"
            initial={{ left: `${cx}%`, top: Y.creators, scale: 1.15, opacity: 0 }}
            animate={{ left: '50%', top: Y.hub, scale: 0.5, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1, ease: [0.6, 0, 0.3, 1], opacity: { times: [0, 0.1, 0.8, 1], duration: 1 } }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(item.image, 64)} alt="" className="hv2-mt-rail__face" />
          </motion.span>
        </>
      )}

      {/* the hub */}
      <div className="hv2-mt-connect__hub" style={{ top: Y.hub }}>
        <span className="hv2-mt-connect__halo" />
        {on && <span key={`p${k}`} className="hv2-mt-connect__ping" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(heroOrbit.logo, 120)} alt="" />
        {on && (
          <span key={`h${k}`} className="hv2-mt-connect__burst">
            {Array.from({ length: 8 }, (_, n) => (
              <i key={n} className="bi bi-heart-fill" style={{ '--k': n }} />
            ))}
          </span>
        )}
      </div>

      {/* the match */}
      <div className="hv2-mt-connect__card" style={{ top: Y.hub + 50 }}>
        <AnimatePresence mode="wait">
          {on && (
            <motion.div
              key={item.id}
              className="hv2-mm__match"
              initial={{ opacity: 0, y: 12, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.45, ease: EASE, delay: 1 }}
            >
              <span className="hv2-mm__match-faces">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(item.image, 60)} alt="" />
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(item.logo, 60, { srcSet: item.logoSrcSet })} alt="" />
                </span>
              </span>
              <span>
                <strong>
                  <i className="bi bi-stars" /> {item.brand} × Creator
                </strong>
                <small>{item.views} views</small>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/**
 * E: a floating cloud. Creator faces and brand logos drift round the ClanConnect logo, each
 * on a dotted thread to it. One brand and its campaign's creator light up at a time, their
 * threads glow, and the match card shows under the logo.
 */
const CLOUD = [
  // [x %, y px, size px, kind] — kind: 'b' brand, 'c' creator (index into HUB_ITEMS / FACES)
  [14, 46, 54, 'c', 0], [40, 22, 62, 'b', 0], [68, 38, 50, 'c', 1], [82, 96, 56, 'b', 1],
  [10, 132, 58, 'b', 2], [82, 180, 52, 'c', 2], [16, 222, 50, 'c', 3], [44, 262, 58, 'b', 3],
  [72, 250, 58, 'c', 4], [86, 214, 40, 'b', 4],
];
export const Cloud = () => {
  const [ref, i] = useStep(HUB_ITEMS.length * 100, 2600, 700);
  const pair = Math.max(0, i) % 5; // brand n and creator n light up together
  const on = i >= 0;
  const item = HUB_ITEMS[pair];
  return (
    <div ref={ref} className="hv2-mt-cloud" aria-hidden="true">
      <div className="hv2-mt-connect__glow" />
      <svg className="hv2-mt-cloud__threads" viewBox="0 0 100 310" preserveAspectRatio="none">
        {CLOUD.map(([x, y, , kind, n], k) => (
          <line key={k} x1={x} y1={y} x2="50" y2="140" className={on && n === pair ? 'is-on' : ''} data-kind={kind} />
        ))}
      </svg>
      {CLOUD.map(([x, y, size, kind, n], k) => {
        const it = HUB_ITEMS[n];
        return (
          <span
            key={k}
            className={`hv2-mt-cloud__item hv2-mt-cloud__item--${kind}${on && n === pair ? ' is-on' : ''}`}
            style={{ left: `${x}%`, top: y, width: size, height: size, '--k': k }}
          >
            {kind === 'b' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...optimizedImg(it.logo, 80, { srcSet: it.logoSrcSet })} alt="" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...optimizedImg(it.image, 70)} alt="" />
            )}
          </span>
        );
      })}
      <div className="hv2-mt-connect__hub" style={{ top: 140 }}>
        <span className="hv2-mt-connect__halo" />
        {on && <span key={`p${i}`} className="hv2-mt-connect__ping" style={{ animationDelay: '0.2s' }} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(heroOrbit.logo, 120)} alt="" />
      </div>
      <div className="hv2-mt-connect__card" style={{ top: 186 }}>
        <AnimatePresence mode="wait">
          {on && (
            <motion.div key={item.id} className="hv2-mm__match" initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4, ease: EASE, delay: 0.3 }}>
              <span>
                <strong>
                  <i className="bi bi-stars" /> {item.brand} × Creator
                </strong>
                <small>{item.views} views</small>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/**
 * F: story rings. A row of creators in spinning story rings; one at a time opens into a
 * story card above the row: their campaign still, a progress bar, the brand they worked
 * with and the real views, with hearts floating up.
 */
export const Stories = () => {
  const items = HUB_ITEMS.slice(0, 6);
  const [ref, i] = useStep(items.length * 100, 3200, 600);
  const k = Math.max(0, i) % items.length;
  const it = items[k];
  return (
    <div ref={ref} className="hv2-mt-stories" aria-hidden="true">
      <div className="hv2-mt-stories__card">
        <AnimatePresence initial={false}>
          <motion.div
            key={it.id}
            className="hv2-mt-stories__shot"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(it.image, 360)} alt="" />
          </motion.div>
        </AnimatePresence>
        <div className="hv2-mt-stories__bars">
          {items.map((x, n) => (
            <span key={x.id}>
              <b key={n === k ? `on${i}` : n} className={n < k ? 'is-done' : n === k ? 'is-on' : ''} />
            </span>
          ))}
        </div>
        <div className="hv2-mt-stories__tag">
          <span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(it.logo, 60, { srcSet: it.logoSrcSet })} alt="" />
          </span>
          <small>Paid partnership</small>
          <em>
            <i className="bi bi-eye-fill" /> {it.views}
          </em>
        </div>
        <div className="hv2-ls__hearts">
          {Array.from({ length: 8 }, (_, n) => (
            <i key={n} className="bi bi-heart-fill" style={{ '--k': n }} />
          ))}
        </div>
      </div>
      <div className="hv2-mt-stories__row">
        {items.map((x, n) => (
          <span key={x.id} className={`hv2-mt-stories__ring${n === k ? ' is-on' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(x.image, 70)} alt="" />
          </span>
        ))}
      </div>
    </div>
  );
};

/**
 * G: flip tiles. A mosaic of creators and brands around the ClanConnect logo; tiles keep
 * turning over in 3D, a creator on one side and the brand of their campaign on the other.
 */
export const FlipTiles = () => {
  const tiles = HUB_ITEMS.slice(0, 8);
  const [ref, i] = useStep(1000, 900, 600);
  const flips = Math.max(0, i + 1);
  // tile n has flipped floor((flips + offset) / 8) times, so they turn one after another
  const ORDER = [0, 5, 2, 7, 4, 1, 6, 3];
  return (
    <div ref={ref} className="hv2-mt-tiles" aria-hidden="true">
      {tiles.map((t, n) => {
        const turns = Math.floor((flips + ORDER[n]) / 8);
        return (
          <span key={t.id} className={`hv2-mt-tiles__tile hv2-mt-tiles__tile--${n}`} style={{ '--k': n }}>
            {/* the outer tile pops in; this inner one turns (an opacity animation would flatten the 3D) */}
            <span className="hv2-mt-tiles__card" style={{ '--r': `${turns * 180}deg` }}>
              <span className="hv2-mt-tiles__face">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(t.image, 140)} alt="" />
              </span>
              <span className="hv2-mt-tiles__face hv2-mt-tiles__face--back">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(t.logo, 90, { srcSet: t.logoSrcSet })} alt="" />
              </span>
            </span>
          </span>
        );
      })}
      <span className="hv2-mt-tiles__hub">
        <span className="hv2-mt-connect__halo" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(heroOrbit.logo, 140)} alt="" />
      </span>
    </div>
  );
};
