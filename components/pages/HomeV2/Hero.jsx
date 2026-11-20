'use client';
import { motion } from 'framer-motion';
import { SplitTitle, PillLink } from './Title';
import { useSiteLoaded } from '@/components/SiteLoader';
import { APP_URL, DEMO_URL } from './content';
import { fadeUp, stagger, EASE } from './motion';
import StatsCard from './HeroVisuals/StatsCard';
import { useAudience } from './audience';

// Brand copy is the live homepage's. Creator copy follows the live "For Influencers &
// Talent Partners" points: direct brand connections, briefs and invoices, full worth.
const HERO_COPY = {
  brands: {
    eyebrow: "It's faster than you think!",
    lines: [['The Most Democratic'], ['Influencer Marketing', 'bold']],
    underline: 'Platform of the World.',
    lead: ['Connect with 80,000+ Influencers', 'Go Live in less than 30 minutes!'],
    ctas: [
      { label: 'Request a demo', to: DEMO_URL },
      { label: 'Sign Up Now', to: APP_URL, external: true },
    ],
  },
  creators: {
    eyebrow: 'Free to join',
    lines: [['Work Directly'], ['With Top Brands.', 'bold']],
    underline: 'Get Your Full Worth.',
    lead: ['Apply to campaigns, manage briefs and invoices,', 'and get paid on one platform.'],
    ctas: [
      { label: 'Join as a creator', to: APP_URL, external: true },
      { label: 'Get the app', to: '#get-the-app' },
    ],
  },
};

/** `Visual` is the right-hand side: the brand orbit with a campaign stats card. */
const Hero = ({ Visual = StatsCard }) => {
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
                <span key="underline" className="hv2-underline">
                  {copy.underline}
                  <svg viewBox="0 0 240 18" aria-hidden="true">
                    <motion.path
                      d="M4 13 C 70 3, 170 3, 236 11"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: loaded ? 1 : 0 }}
                      transition={{ duration: 0.9, delay: 1, ease: EASE }}
                    />
                  </svg>
                </span>,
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
