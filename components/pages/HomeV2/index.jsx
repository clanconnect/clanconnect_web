'use client';
import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig, motion } from 'framer-motion';
import Hero from './Hero';
import { TrustedBy, WhyClanConnect, Stats } from './Sections';
import Platform from './Platform';
import Statement from './Statement';
import Community from './Community';
import Zap from './Zap';
import Reach from './Reach';
import TopCampaigns from './TopCampaigns';
import { Testimonials, FinalCta } from './Testimonials';
import { PricingTeaser, Faq } from './PricingFaq';
import AppDownload from './AppDownload';
import { AudienceProvider, AudienceSwitch, useAudience } from './audience';

// Sections each audience sees, in order. The hero and "Trusted by" are shared.
const BrandSections = () => (
  <>
    <WhyClanConnect />
    <Stats />
    {/* Product */}
    <Platform only="brands" />
    {/* Value and proof */}
    <Statement />
    <Reach />
    <TopCampaigns />
    <Testimonials only="brands" />
    {/* Decide */}
    <PricingTeaser only="brands" />
    <AppDownload only="brands" />
    <Faq tags={['Pricing', 'Brands']} />
    <FinalCta audience="brands" />
  </>
);

const CreatorSections = () => (
  <>
    {/* Creator toolkit first */}
    <Zap />
    {/* Why join (the community section carries the "For Influencers" points) */}
    <Community />
    {/* Product */}
    <Platform only="creators" />
    {/* Creator Spotlight was removed 2026-12-01 (it repeated the Testimonials creators). Backup kept:
        Spotlight.jsx + `spotlight` in content.js + .hv2-spot* styles in _home-v2.scss. To restore, import it and add <Spotlight /> here. */}
    {/* Proof: campaigns creators have been part of */}
    <TopCampaigns />
    <Testimonials only="creators" />
    {/* Decide */}
    <PricingTeaser only="creators" />
    <AppDownload only="creators" />
    <Faq tags={['Pricing', 'Creators', 'Zap']} />
    <FinalCta audience="creators" />
  </>
);

const AudienceSections = () => {
  const { audience } = useAudience();

  // The sections remount on a switch; re-measure scroll animations once they're in.
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => clearTimeout(id);
  }, [audience]);

  return (
    <motion.div key={audience} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      {audience === 'creators' ? <CreatorSections /> : <BrandSections />}
    </motion.div>
  );
};

/**
 * Home page redesign ("Creators and Brands, Growing Together"). A For Brands / For Creators
 * switch under the header picks which sections show (see audience.jsx).
 * Motion: Framer Motion for reveals, count-ups, switches and carousels; GSAP for
 * loops, scroll parallax and timers. Loops pause off-screen, and everything is
 * disabled under prefers-reduced-motion.
 */
const HomeV2 = ({ className = '', HeroVisual, CreatorHeroVisual }) => {
  useEffect(() => {
    document.body.classList.add('page-home-v2');
    return () => document.body.classList.remove('page-home-v2');
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AudienceProvider>
      <main className={`hv2 ${className}`}>
        {/* Sticky for the whole page, so it sits outside the hero. */}
        <AudienceSwitch />
        <Hero Visual={HeroVisual} CreatorVisual={CreatorHeroVisual} />
        <TrustedBy />
        <AudienceSections />
      </main>
      </AudienceProvider>
    </MotionConfig>
  );
};

export default HomeV2;
