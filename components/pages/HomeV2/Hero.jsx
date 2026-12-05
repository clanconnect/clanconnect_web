'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { optimizedImg } from '@/components/ui/Img';
import { CREATORS, useStep } from './HeroVisuals/live';
import { TagChip, Rails, Bubbles, ConnectScene, Cloud, Stories, FlipTiles } from './MobileTitles';
import { AnimatePresence, motion } from 'framer-motion';
import { SplitTitle, PillLink } from './Title';
import { useSiteLoaded } from '@/components/SiteLoader';
import { APP_URL, DEMO_URL } from './content';
import { fadeUp, stagger, EASE } from './motion';
import CornerToasts from './HeroVisuals/CornerToasts';
import { useAudience } from './audience';

// Brand copy: the new tagline plus the live homepage's lead (influencer count now 100K+).
// Creator copy: a short headline whose last word cycles through what creators earn and run
// on ClanConnect (brand deals, affiliate revenue, Zap automations, Zap storefront).
const HERO_COPY = {
  brands: {
    eyebrow: "It's faster than you think!",
    lines: [['Connecting Brands.']],
    underlineLead: 'Empowering',
    underline: 'Creators.',
    underlineWeight: 'bold',
    lead: ['Connect with 100K+ Influencers', 'Go Live in less than 30 minutes!'],
    // Phones: one short line under the compact headline, above the connection scene.
    sub: 'Connect with 100K+ Influencers',
    // Phones show these as a moving strip instead of the lead (less static text).
    points: [
      { icon: 'bi-people-fill', text: '100K+ influencers', c: '#8b5cf6' },
      { icon: 'bi-rocket-takeoff-fill', text: 'Live in under 30 min', c: '#ff4f6d' },
      { icon: 'bi-search', text: 'Influencer discovery', c: '#1592e0' },
      { icon: 'bi-chat-dots-fill', text: 'Chat & approve content', c: '#22b573' },
      { icon: 'bi-graph-up-arrow', text: '30+ insightful metrics', c: '#f5a623' },
    ],
    ctas: [
      { label: 'Request a demo', to: DEMO_URL },
      { label: 'Sign Up Now', to: APP_URL, external: true },
    ],
  },
  creators: {
    eyebrow: 'Free to join',
    lines: [['Grow & Earn With']],
    rotate: ['Brand Deals.', 'Affiliate Revenue.', 'DM Automation.', 'Your Storefront.'],
    underlineWeight: 'bold',
    lead: ['Campaigns, affiliate links, automation and a storefront,', 'all in one app.'],
    points: [
      { icon: 'bi-megaphone-fill', text: 'Brand deals', c: '#8b5cf6' },
      { icon: 'bi-link-45deg', text: 'Affiliate revenue', c: '#ff4f6d' },
      { icon: 'bi-lightning-charge-fill', text: 'DM automation', c: '#1592e0' },
      { icon: 'bi-bag-heart-fill', text: 'Your storefront', c: '#f5a623' },
      { icon: 'bi-file-earmark-text-fill', text: 'Briefs & invoices', c: '#22b573' },
    ],
    ctas: [
      { label: 'Join as a creator', to: APP_URL, external: true },
      { label: 'Get the app', to: '#get-the-app' },
    ],
  },
};

const ROTATE_MS = 2400;

// Phone-only hero treatments, previewed with ?mh=a|b|c on the home page (none by default):
//   a  orbit behind the title: the visual sits faded behind the copy, nothing below it
//   b  sparkle title: floating creator/platform bubbles round the title, an avatar chip with
//      a 0 -> 100K+ count, a shimmer on the bold line; orbit below, pulled up closer
//   c  sunrise: the orbit rises behind the lower half of the copy, fading out at the top
const MOBILE_STYLES = ['a', 'b', 'c'];
/** A preview choice from the URL (?name=value), or `fallback`. Read after mount. */
const useUrlChoice = (name, values, fallback = null) => {
  const [v, setV] = useState(fallback);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get(name);
    if (values.includes(q)) setV(q);
  }, [name, values]);
  return v;
};
const useMobileHeroStyle = () => useUrlChoice('mh', MOBILE_STYLES);

// Small bubbles that float round the title on phones (style b).
const SPARKS = [
  { face: CREATORS[0], spot: 0 },
  { icon: 'bi-instagram', tone: 'ig', spot: 1 },
  { icon: 'bi-heart-fill', tone: 'pink', spot: 2 },
  { face: CREATORS[3], spot: 3 },
  { icon: 'bi-youtube', tone: 'yt', spot: 4 },
];
const TitleSparks = () => (
  <span className="hv2-sparks" aria-hidden="true">
    {SPARKS.map((s) => (
      <span key={s.spot} className={`hv2-sparks__item hv2-sparks__item--${s.spot}`}>
        {s.face ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...optimizedImg(s.face, 44)} alt="" />
        ) : (
          <i className={`bi ${s.icon} is-${s.tone}`} />
        )}
      </span>
    ))}
  </span>
);

/** Avatar stack with a count that runs up to 100K+ once the loader opens (style b). */
const CreatorCount = ({ play }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!play) return undefined;
    const start = performance.now();
    let raf;
    const step = (t) => {
      const p = Math.min(1, (t - start) / 1400);
      setN(Math.round(100 * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [play]);
  return (
    <span className="hv2-count" aria-label="100K+ creators">
      <span className="hv2-count__faces" aria-hidden="true">
        {CREATORS.slice(0, 4).map((f) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={f} {...optimizedImg(f, 40)} alt="" />
        ))}
      </span>
      <b aria-hidden="true">{n}K+</b>
      <span aria-hidden="true">creators</span>
    </span>
  );
};

/**
 * One word at a time slides up into the headline's last line. Screen readers get the
 * whole list once instead of a changing word.
 */
const RotatingWord = ({ words, play }) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!play) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), ROTATE_MS);
    return () => clearInterval(t);
  }, [play, words]);

  return (
    <>
      <span className="hv2-rotate" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={words[i]}
            className="hv2-rotate__word"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {words[i]}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="visually-hidden">{words.join(' ')}</span>
    </>
  );
};

// Phones: the audience's points, in place of the lead. Styles, previewed with ?pts=:
//   a  strip: chips sliding past in a loop (default)
//   b  spotlight: all chips wrapped, popping in, a highlight moving from one to the next
//   c  one at a time: a single chip flips up into place, with progress dots
//   d  dock: a row of icons; the active one opens into a pill with its label
//   e  typewriter: each point typed out after its icon, then erased
const POINT_STYLES = ['a', 'b', 'c', 'd', 'e'];
// Phones with no big title (see MobileTitles.jsx). LIVE: d. Kept as backup (?mt=): a visual first with a tagline chip,
// b brand/creator rails, c headline words as floating bubbles.
const TITLE_STYLES = ['a', 'b', 'c', 'd', 'e', 'f', 'g']; // d connection scene, e floating cloud, f story rings, g flip tiles
const SEQ_MODES = ['loop', 'once'];
const TITLE_MS = 4200; // the title on screen (its reveal included)
const FX_MS = 6500; // the animated elements on screen, when looping

/** 'title' then 'fx' (then back, when looping). `cycle` counts fx turns, to replay them. */
const useTitleSequence = (mode, play) => {
  const [phase, setPhase] = useState('title');
  const [cycle, setCycle] = useState(0);
  useEffect(() => {
    if (!mode || !play) return undefined;
    let t;
    const toFx = () => {
      setPhase('fx');
      setCycle((c) => c + 1);
      if (mode === 'loop') t = setTimeout(toTitle, FX_MS);
    };
    const toTitle = () => {
      setPhase('title');
      t = setTimeout(toFx, TITLE_MS);
    };
    t = setTimeout(toFx, TITLE_MS);
    return () => clearTimeout(t);
  }, [mode, play]);
  return [phase, cycle];
};

/**
 * Phones: size the swap box to whichever side is showing, so there's no empty gap under the
 * shorter one (the height change is a CSS transition, so content below glides).
 */
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const useSwapHeight = (ref, phase, on) => {
  useIsoLayoutEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    if (!on || !window.matchMedia('(max-width: 767px)').matches) {
      box.style.height = '';
      return undefined;
    }
    const child = box.querySelector(phase === 'fx' ? '.hv2-hero__swap-fx' : '.hv2-hero__swap-title');
    const fit = () => {
      box.style.height = `${child.offsetHeight}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(child);
    return () => ro.disconnect();
  }, [ref, phase, on]);
};
const Chip = ({ p, className = '' }) => (
  <span className={`hv2-points__chip ${className}`} style={{ '--c': p.c }}>
    <i className={`bi ${p.icon}`} />
    {p.text}
  </span>
);

const Typewriter = ({ points }) => {
  const [ref, i] = useStep(points.length * 1000, 2600, 200);
  const p = points[Math.max(0, i) % points.length];
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    let k = 0;
    const t = setInterval(() => {
      k += 1;
      setN(k);
      if (k >= p.text.length) clearInterval(t);
    }, 45);
    return () => clearInterval(t);
  }, [p]);
  return (
    <span ref={ref} className="hv2-points__type" style={{ '--c': p.c }}>
      <i className={`bi ${p.icon}`} key={p.text} />
      <span>{p.text.slice(0, n)}</span>
      <b />
    </span>
  );
};

const Cycling = ({ points, style }) => {
  const [ref, i] = useStep(points.length * 1000, style === 'b' ? 1400 : 1900, 900);
  const k = Math.max(0, i) % points.length;

  if (style === 'b')
    return (
      <div ref={ref} className="hv2-points__spot">
        {points.map((p, n) => (
          <Chip key={p.text} p={p} className={n === k && i >= 0 ? 'is-on' : ''} />
        ))}
      </div>
    );
  if (style === 'c')
    return (
      <div ref={ref} className="hv2-points__one">
        <span className="hv2-points__one-mask">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={k}
              initial={{ y: '110%', rotateX: -60, opacity: 0 }}
              animate={{ y: '0%', rotateX: 0, opacity: 1 }}
              exit={{ y: '-110%', rotateX: 60, opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <Chip p={points[k]} />
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="hv2-points__dots">
          {points.map((p, n) => (
            <i key={p.text} className={n === k ? 'is-on' : ''} style={{ '--c': p.c }} />
          ))}
        </span>
      </div>
    );
  // d, dock
  return (
    <div ref={ref} className="hv2-points__dock">
      {points.map((p, n) => (
        <motion.span
          key={p.text}
          layout
          className={`hv2-points__dock-item${n === k ? ' is-on' : ''}`}
          style={{ '--c': p.c, borderRadius: 999 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <motion.i layout className={`bi ${p.icon}`} />
          {n === k && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
              {p.text}
            </motion.span>
          )}
        </motion.span>
      ))}
    </div>
  );
};

const PointsStrip = ({ points, style = 'a' }) => (
  <div className={`hv2-points hv2-points--${style}`}>
    <ul className="visually-hidden">
      {points.map((p) => (
        <li key={p.text}>{p.text}</li>
      ))}
    </ul>
    <div aria-hidden="true">
      {style === 'a' && (
        <div className="hv2-points__track">
          {[0, 1].map((copy) => points.map((p) => <Chip key={`${copy}${p.text}`} p={p} />))}
        </div>
      )}
      {style === 'e' && <Typewriter points={points} />}
      {['b', 'c', 'd'].includes(style) && <Cycling points={points} style={style} />}
    </div>
  </div>
);

/**
 * `Visual` is the right-hand side: the brand orbit with a campaign stats card, and the
 * loader's workflow notifications popping up in the corners outside the orbit.
 * `CreatorVisual`, if set, replaces it on the creators view only (brands keep `Visual`).
 */
const Hero = ({ Visual: VisualProp, CreatorVisual }) => {
  const Visual = VisualProp || CornerToasts;
  // /home_preview/* pages pass their own visual: those keep it on every screen size.
  const previewing = !!(VisualProp || CreatorVisual);
  // Hold the entrance until the site loader opens, so it plays in view, not behind it.
  const loaded = useSiteLoaded();

  const { audience } = useAudience();
  const copy = HERO_COPY[audience];
  const mh = useMobileHeroStyle();
  const pts = useUrlChoice('pts', POINT_STYLES, 'a');
  // Phones show scene D (the connection) in place of the headline by default; ?mt= previews
  // the others, ?mt=off the plain headline.
  const mtChoice = useUrlChoice('mt', [...TITLE_STYLES, 'off'], 'd');
  const mt = mtChoice === 'off' ? null : mtChoice;
  // ?seq=loop|once (with ?mt=b or c): show the title first, then the animated elements.
  const seqParam = useUrlChoice('seq', SEQ_MODES);
  const seq = seqParam && mt && mt !== 'a' ? seqParam : null;
  const [phase, cycle] = useTitleSequence(seq, loaded);
  const swapRef = useRef(null);
  useSwapHeight(swapRef, phase, !!seq);

  return (
    <section className={`hv2-hero${mh ? ` hv2-hero--m-${mh}` : ''}${mt ? ` hv2-hero--mt-${mt}${seq ? ' hv2-hero--seq' : ' hv2-hero--mt'}` : ''}`}>
      <div className="container hv2-hero__grid">
        {/* Framer Motion: fade up + stagger. Keyed by audience so it replays on a switch. */}
        <motion.div
          key={audience}
          className="hv2-hero__copy"
          variants={stagger(0.12, 0.1)}
          initial="hidden"
          animate={loaded ? 'show' : 'hidden'}
        >
          {mh === 'b' && <TitleSparks />}
          <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
            {copy.eyebrow}
          </motion.span>
          {mt === 'a' && <TagChip audience={audience} words={copy.rotate || []} />}
          {mh === 'b' && (
            <motion.span className="hv2-hero__count" variants={fadeUp}>
              <CreatorCount play={loaded} />
            </motion.span>
          )}
          {/* Phones, ?seq: the title and the animated elements take turns in one spot. */}
          <div ref={swapRef} className={`hv2-hero__swap${seq && phase === 'fx' ? ' is-fx' : ''}`}>
            <div className="hv2-hero__swap-title">
            <SplitTitle
              as="h1"
              size="xl"
              onMount
              play={loaded}
              className={`hv2-hero__title hv2-hero__title--${audience}`}
              lines={[
                ...copy.lines,
                [
                  <span key="underline">
                    {copy.underlineLead && `${copy.underlineLead} `}
                    <span className="hv2-underline">
                      {copy.rotate ? <RotatingWord words={copy.rotate} play={loaded} /> : copy.underline}
                      <svg viewBox="0 0 240 18" aria-hidden="true">
                        <motion.path
                          d="M4 13 C 70 3, 170 3, 236 11"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: loaded ? 1 : 0 }}
                          transition={{ duration: 0.9, delay: 1, ease: EASE }}
                        />
                      </svg>
                    </span>
                  </span>,
                  copy.underlineWeight,
                ],
              ]}
            />
            {copy.sub && <p className="hv2-hero__sub">{copy.sub}</p>}
            </div>
            <div key={`fx${cycle}`} className="hv2-hero__swap-fx">
            {mt === 'b' && (
              <motion.div className="hv2-hero__mt" variants={fadeUp}>
                <Rails audience={audience} />
              </motion.div>
            )}
            {mt === 'c' && (
              <motion.div className="hv2-hero__mt" variants={fadeUp}>
                <Bubbles audience={audience} />
              </motion.div>
            )}
            {mt === 'd' && (
              <motion.div className="hv2-hero__mt" variants={fadeUp}>
                <ConnectScene />
              </motion.div>
            )}
            {['e', 'f', 'g'].includes(mt) && (
              <motion.div className="hv2-hero__mt" variants={fadeUp}>
                {{ e: <Cloud />, f: <Stories />, g: <FlipTiles /> }[mt]}
              </motion.div>
            )}
            </div>
          </div>
          <motion.p className="hv2-hero__lead" variants={fadeUp}>
            {copy.lead[0]}
            <br />
            {copy.lead[1]}
          </motion.p>
          <motion.div className="hv2-hero__points" variants={fadeUp}>
            <PointsStrip key={audience} points={copy.points} style={pts} />
          </motion.div>
          <motion.div className={`hv2-hero__actions hv2-hero__actions--${audience}`} variants={fadeUp}>
            {copy.ctas.map((c, i) => (
              <PillLink key={c.label} to={c.to} target={c.external ? '_blank' : undefined} variant={i ? 'outline' : undefined}>
                {c.label}
              </PillLink>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          className="hv2-hero__visual"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={loaded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        >
          {/* Live: the connection scene (the phones' one, bigger) for both audiences; on phones
              it shows in the copy instead, so this column is hidden there. ?mt=off: the orbit. */}
          {mt === 'd' && !previewing ? (
            <ConnectScene wide />
          ) : audience === 'creators' && CreatorVisual ? (
            <CreatorVisual key="creators" />
          ) : (
            <Visual key="brands" />
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
