'use client';
import { MotionConfig } from 'framer-motion';
import Hero from './Hero';
import Mission from './Mission';
import Values from './Values';
import { Founders, Team, Award } from './People';

/**
 * About page, in the home page's design system (.hv2 styles, SplitTitle, PillLink,
 * shared motion helpers). Page-specific styles are .abv-* in pages/_about-v2.scss.
 * No closing CTA band: the footer's "Have questions about our platform?" card covers it.
 */
const AboutV2 = ({ className = '' }) => (
  <MotionConfig reducedMotion="user">
    <main className={`hv2 abv ${className}`}>
      <Hero />
      <Mission />
      <Values />
      <Founders />
      <Team />
      <Award />
    </main>
  </MotionConfig>
);

export default AboutV2;
