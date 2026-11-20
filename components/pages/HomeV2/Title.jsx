'use client';
import { motion } from 'framer-motion';
import { Link } from '@/lib/router';
import { EASE } from './motion';

// Framer Motion: each line slides up from behind its own mask, one after another.
const lineReveal = {
  hidden: { y: '105%' },
  show: (i) => ({ y: '0%', transition: { duration: 0.9, ease: EASE, delay: i * 0.12 } }),
};

const MotionTags = { h1: motion.h1, h2: motion.h2, div: motion.div };

/**
 * The page-wide headline style: stacked lines alternating light and bold weight.
 *
 *   <SplitTitle lines={[['Creator-led'], ['Content. Real', 'bold'], ['Results']]} />
 *
 * `after` renders at the end of the last line (an inline button, an underline...).
 * `onMount` plays on load instead of on scroll (for the hero); `play={false}` holds it.
 */
export const SplitTitle = ({ as = 'h2', lines, size = 'lg', tone, className = '', after, onMount, play: playNow = true, textHidden, ...rest }) => {
  const Tag = MotionTags[as] || motion.h2;
  const play = onMount ? { initial: 'hidden', animate: playNow ? 'show' : 'hidden' } : { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.4 } };

  return (
    <Tag className={`hv2-title hv2-title--${size}${tone ? ` hv2-title--${tone}` : ''} ${className}`} {...play} {...rest}>
      {lines.map(([text, weight = 'light'], i) => (
        <span key={i} className="hv2-title__line">
          <motion.span
            className={`hv2-title__words is-${weight}`}
            variants={lineReveal}
            custom={i}
            aria-hidden={textHidden || undefined}
          >
            {text}
          </motion.span>
          {i === lines.length - 1 && after}
          {i < lines.length - 1 && ' '}
        </span>
      ))}
    </Tag>
  );
};

/** Plain-text version of the lines, for aria-labels / visually hidden headings. */
export const titleText = (lines) => lines.map(([t]) => (typeof t === 'string' ? t : '')).join(' ');

/** The page-wide button: pill with a ↗ arrow. variant: dark | outline | white */
export const PillLink = ({ to, variant = 'dark', children, className = '', ...rest }) => (
  <Link to={to} className={`hv2-pill hv2-pill--${variant} ${className}`} {...rest}>
    {children}
    <i className="bi bi-arrow-up-right" aria-hidden="true" />
  </Link>
);
