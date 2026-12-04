'use client';
import { useEffect, useState } from 'react';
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
    ctas: [
      { label: 'Join as a creator', to: APP_URL, external: true },
      { label: 'Get the app', to: '#get-the-app' },
    ],
  },
};

const ROTATE_MS = 2400;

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

/**
 * `Visual` is the right-hand side: the brand orbit with a campaign stats card, and the
 * loader's workflow notifications popping up in the corners outside the orbit.
 */
const Hero = ({ Visual = CornerToasts }) => {
  // Hold the entrance until the site loader opens, so it plays in view, not behind it.
  const loaded = useSiteLoaded();

  const { audience } = useAudience();
  const copy = HERO_COPY[audience];

  return (
    <section className="hv2-hero">
      <div className="container hv2-hero__grid">
        {/* Framer Motion: fade up + stagger. Keyed by audience so it replays on a switch. */}
        <motion.div
          key={audience}
          className="hv2-hero__copy"
          variants={stagger(0.12, 0.1)}
          initial="hidden"
          animate={loaded ? 'show' : 'hidden'}
        >
          <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
            {copy.eyebrow}
          </motion.span>
          <SplitTitle
            as="h1"
            size="xl"
            onMount
            play={loaded}
            className="hv2-hero__title"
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
          <motion.p className="hv2-hero__lead" variants={fadeUp}>
            {copy.lead[0]}
            <br />
            {copy.lead[1]}
          </motion.p>
          <motion.div className="hv2-hero__actions" variants={fadeUp}>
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
          <Visual />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
