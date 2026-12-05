'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useSiteLoaded } from '@/components/SiteLoader';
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
 *
 * The rails scroll on their own (CSS), so a pair is only picked once its brand logo and its
 * creator are both on screen in their rails. The beams start at those exact tiles and follow
 * them while they draw, so a beam always joins the brand and creator the card names.
 */
const PAIR_MS = 3000;
const BEAM_MS = 1600;
// Scene geometry, px: phones, and `wide` for the hero's visual column on tablets and desktops.
// y = the rails' and hub's centres; bOff / cOff = from a rail's centre to where its beam starts
// (the tile's lower / the face's upper edge); bend = the beams' curve control offsets.
const GEO = {
  phone: { H: 330, brands: 40, hub: 150, creators: 290, bOff: 22, cOff: 26, bend: [40, 70], card: 50, logo: 80, face: 64, hubImg: 120 },
  wide: { H: 540, brands: 74, hub: 270, creators: 466, bOff: 34, cOff: 40, bend: [70, 125], card: 84, logo: 120, face: 88, hubImg: 160 },
};
// Where a tile's centre may be (% of the scene width) when its pair is picked: clear of the
// rails' faded edges, with room to keep sliding (brands go left, creators right) while the beam draws.
const ZONE = { brands: [18, 90], creators: [10, 82] };
const POLL_MS = 80;
const GIVE_UP_MS = 4000;

// The bottom rail holds the campaigns' own creators (as many faces as before), so every face
// on it can be picked and a pair lines up often.
const CONNECT_FACES = HUB_ITEMS.map((it) => ({ src: it.image, id: it.id }));

const centreX = (el, box) => {
  const r = el.getBoundingClientRect();
  return ((r.left + r.width / 2 - box.left) / box.width) * 100;
};
const brandBeam = (g, x) => `M ${x} ${g.brands + g.bOff} C ${x} ${g.hub - g.bend[0]}, 50 ${g.hub - g.bend[1]}, 50 ${g.hub}`;
const creatorBeam = (g, x) => `M ${x} ${g.creators - g.cOff} C ${x} ${g.hub + g.bend[0]}, 50 ${g.hub + g.bend[1]}, 50 ${g.hub}`;

/** The first copy of campaign `id`'s tile in a rail whose centre is inside `zone`. */
const tileInZone = (root, rail, id, box, [lo, hi]) => {
  for (const el of root.querySelectorAll(`.hv2-mt-rail--${rail} [data-id="${id}"]`)) {
    const x = centreX(el, box);
    if (x >= lo && x <= hi) return { el, x };
  }
  return null;
};

/**
 * Every PAIR_MS (once the loader has opened and while the scene is on screen), picks the next
 * campaign, in order, whose brand and creator are both in view, waiting for the rails to line
 * one up if need be. If none lines up (rails stopped, e.g. reduced motion) it still moves on,
 * with the match card alone and no beams.
 */
const useConnectPair = () => {
  const ref = useRef(null);
  const inView = useInView(ref);
  const loaded = useSiteLoaded();
  const [pair, setPair] = useState(null);
  const last = useRef({ n: -1, k: -1 });

  useEffect(() => {
    if (!loaded || !inView) return undefined;
    let timer;
    let waited = 0;
    const pick = () => {
      const root = ref.current;
      if (!root) return;
      const box = root.getBoundingClientRect();
      const len = HUB_ITEMS.length;
      let found = null;
      for (let s = 1; s <= len && !found; s += 1) {
        const n = (last.current.n + s + len) % len;
        if (n === last.current.n && len > 1) continue;
        const { id } = HUB_ITEMS[n];
        const b = tileInZone(root, 'brands', id, box, ZONE.brands);
        const c = b && tileInZone(root, 'creators', id, box, ZONE.creators);
        if (b && c) found = { n, b, c };
      }
      if (!found && waited < GIVE_UP_MS) {
        waited += POLL_MS;
        timer = setTimeout(pick, POLL_MS);
        return;
      }
      const n = found ? found.n : (last.current.n + 1) % len;
      const k = last.current.k + 1;
      last.current = { n, k };
      waited = 0;
      setPair({ k, item: HUB_ITEMS[n], b: found?.b ?? null, c: found?.c ?? null });
      timer = setTimeout(pick, PAIR_MS);
    };
    timer = setTimeout(pick, last.current.k < 0 ? 900 : PAIR_MS);
    return () => clearTimeout(timer);
  }, [loaded, inView]);

  return [ref, pair];
};

/**
 * `wide`: the bigger version that stands in for the orbit in the hero's visual column on
 * tablets and desktops (the phone one sits in the copy). It is laid out on a 540px square and
 * scaled to the column, so it keeps its proportions at every size. Only the one on screen runs.
 */
export const ConnectScene = ({ wide = false }) => {
  if (!wide) return <Connect g={GEO.phone} />;
  return <FitSquare size={GEO.wide.H}><Connect g={GEO.wide} wide /></FitSquare>;
};

/** Scales its `size` px square child to fill its own (square) box. */
const FitSquare = ({ size, children }) => {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / size || 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);
  return (
    <div ref={ref} className="hv2-mt-fit">
      <div className="hv2-mt-fit__stage" style={{ width: size, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
};

const Connect = ({ g, wide = false }) => {
  const Y = g;
  const H = g.H;
  // its own gradient id: both scenes are in the page, one of them hidden
  const gid = `hv2-mt-beam-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const [ref, pair] = useConnectPair();
  const on = pair != null;
  const beams = on && pair.b != null;
  const k = on ? pair.k : 0;
  const item = on ? pair.item : HUB_ITEMS[0];
  const bPath = useRef(null);
  const cPath = useRef(null);

  // the tiles keep sliding in their rails: keep the beams' ends on them while they draw
  useEffect(() => {
    if (!pair?.b) return undefined;
    const root = ref.current;
    let raf;
    const end = performance.now() + BEAM_MS + 100;
    const tick = (t) => {
      if (!root) return;
      const box = root.getBoundingClientRect();
      bPath.current?.setAttribute('d', brandBeam(g, centreX(pair.b.el, box)));
      cPath.current?.setAttribute('d', creatorBeam(g, centreX(pair.c.el, box)));
      if (t < end) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pair, ref, g]);

  return (
    <div ref={ref} className={`hv2-mt-connect${wide ? ' hv2-mt-connect--wide' : ''}`} style={{ height: H }} aria-hidden="true">
      <div className="hv2-mt-connect__glow" />

      {/* the two rails, reusing B's pieces */}
      <div className="hv2-mt-connect__rail hv2-mt-rail hv2-mt-rail--brands" style={{ top: Y.brands }}>
        <div className="hv2-mt-rail__track">
          <div className="hv2-mt-rail__run">
            {[0, 1].map((c) =>
              HUB_ITEMS.map((it) => (
                <span key={`${c}${it.id}`} className="hv2-mt-rail__logo" data-id={it.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(it.logo, g.logo, { srcSet: it.logoSrcSet })} alt="" />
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
              CONNECT_FACES.map((f) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`${c}${f.src}`} {...optimizedImg(f.src, g.face)} alt="" className="hv2-mt-rail__face" data-id={f.id} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* beams from this pair's tiles into the hub */}
      <svg className="hv2-mt-connect__beams" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22a8e1" />
            <stop offset="0.5" stopColor="#8b6fc4" />
            <stop offset="1" stopColor="#ec008c" />
          </linearGradient>
        </defs>
        {beams && (
          <g key={k}>
            <motion.path
              ref={bPath}
              d={brandBeam(g, pair.b.x)}
              style={{ stroke: `url(#${gid})` }}
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0] }}
              transition={{ duration: BEAM_MS / 1000, times: [0, 0.6, 1], ease: 'easeOut' }}
            />
            <motion.path
              ref={cPath}
              d={creatorBeam(g, pair.c.x)}
              style={{ stroke: `url(#${gid})` }}
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0] }}
              transition={{ duration: BEAM_MS / 1000, times: [0, 0.6, 1], ease: 'easeOut' }}
            />
          </g>
        )}
      </svg>

      {/* the pair flying in, from where their tiles are */}
      {beams && (
        <>
          <motion.span
            key={`b${k}`}
            className="hv2-mt-connect__fly hv2-mt-rail__logo"
            initial={{ left: `${pair.b.x}%`, top: Y.brands, scale: 1.15, opacity: 0 }}
            animate={{ left: '50%', top: Y.hub, scale: 0.5, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1, ease: [0.6, 0, 0.3, 1], opacity: { times: [0, 0.1, 0.8, 1], duration: 1 } }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(item.logo, g.logo, { srcSet: item.logoSrcSet })} alt="" />
          </motion.span>
          <motion.span
            key={`c${k}`}
            className="hv2-mt-connect__fly"
            initial={{ left: `${pair.c.x}%`, top: Y.creators, scale: 1.15, opacity: 0 }}
            animate={{ left: '50%', top: Y.hub, scale: 0.5, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1, ease: [0.6, 0, 0.3, 1], opacity: { times: [0, 0.1, 0.8, 1], duration: 1 } }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(item.image, g.face)} alt="" className="hv2-mt-rail__face" />
          </motion.span>
        </>
      )}

      {/* the hub */}
      <div className="hv2-mt-connect__hub" style={{ top: Y.hub }}>
        <span className="hv2-mt-connect__halo" />
        {on && <span key={`p${k}`} className="hv2-mt-connect__ping" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(heroOrbit.logo, g.hubImg)} alt="" />
        {on && (
          <span key={`h${k}`} className="hv2-mt-connect__burst">
            {Array.from({ length: 8 }, (_, n) => (
              <i key={n} className="bi bi-heart-fill" style={{ '--k': n }} />
            ))}
          </span>
        )}
      </div>

      {/* the match */}
      <div className="hv2-mt-connect__card" style={{ top: Y.hub + g.card }}>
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
