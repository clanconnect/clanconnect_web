'use client';
import { useEffect, useLayoutEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Shared Framer Motion variants for the home page.
export const EASE = [0.22, 1, 0.36, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export const stagger = (staggerChildren = 0.12, delayChildren = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
});

// Plays once, when ~20% of the element is on screen.
export const inView = {
  initial: 'hidden',
  whileInView: 'show',
  viewport: { once: true, amount: 0.2 },
};

export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// GSAP matchMedia query: animations only run when the user hasn't asked for reduced motion.
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

/**
 * Pauses endless GSAP loops while their section is off-screen, so only what the
 * visitor can see is moving (and nothing burns CPU below the fold).
 * Call inside a gsap.matchMedia()/context so it is cleaned up with the tweens.
 */
export const pauseOffscreen = (trigger, tweens) =>
  ScrollTrigger.create({
    trigger,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => tweens.forEach((t) => (self.isActive ? t.resume() : t.pause())),
  });
