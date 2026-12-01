'use client';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { testimonialGroups, DEMO_URL, APP_URL } from './content';
import { fadeUp, stagger, inView, EASE } from './motion';
import { SplitTitle, PillLink } from './Title';
import { optimizedImg } from '@/components/ui/Img';

/**
 * Testimonials with a Brands / Creators switch. Manual only (no autoplay): the
 * page already has two auto-advancing sections.
 * Framer Motion: sliding switch pill (layoutId), slide/fade between quotes.
 */
export const Testimonials = ({ only }) => {
  // `only` locks the section to one audience's quotes and hides the switch.
  const [group, setGroup] = useState(() => Math.max(0, testimonialGroups.findIndex((g) => g.key === only)));
  const [[index, dir], setState] = useState([0, 1]);
  const reduce = useReducedMotion();
  const items = testimonialGroups[group].items;
  const t = items[index];

  const go = (step) => setState(([i]) => [(i + step + items.length) % items.length, step]);
  const pickGroup = (g) => {
    setGroup(g);
    setState([0, 1]);
  };

  const slide = {
    enter: (d) => ({ opacity: 0, x: reduce ? 0 : d * 60 }),
    center: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE } },
    exit: (d) => ({ opacity: 0, x: reduce ? 0 : d * -60, transition: { duration: 0.3 } }),
  };

  return (
    <section className="hv2-testimonial container" aria-labelledby="hv2-testi-title">
      <motion.div className="hv2-testimonial__head" variants={stagger(0.1)} {...inView}>
        <SplitTitle id="hv2-testi-title" size="md" lines={[['Real Experiences,'], ['Real Results', 'bold']]} />
        {!only && (
        <motion.div className="hv2-switch" role="tablist" aria-label="Testimonials from" variants={fadeUp}>
          {testimonialGroups.map((g, i) => (
            <button
              key={g.key}
              type="button"
              role="tab"
              aria-selected={i === group}
              className={i === group ? 'is-active' : undefined}
              onClick={() => pickGroup(i)}
            >
              {i === group && (
                <motion.span layoutId="hv2-testi-switch" className="hv2-switch__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
              )}
              <span className="hv2-switch__label">{g.label}</span>
            </button>
          ))}
        </motion.div>
        )}
      </motion.div>

      <motion.div className="hv2-testimonial__body" variants={fadeUp} {...inView} aria-roledescription="carousel">
        <span className="hv2-testimonial__mark" aria-hidden="true">
          &ldquo;
        </span>
        <div className="hv2-testimonial__stage" aria-live="polite">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.figure
              key={t.id}
              className="hv2-testimonial__slide"
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <blockquote className={t.quote.length > 380 ? 'is-xlong' : t.quote.length > 160 ? 'is-long' : undefined}>
                {t.quote}
              </blockquote>
              <figcaption className="hv2-testimonial__person">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...optimizedImg(t.avatar, 64)} alt="" loading="lazy" />
                <div>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                  {t.logo && t.logo !== t.avatar && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="hv2-testimonial__logo" {...optimizedImg(t.logo, 128)} alt="" loading="lazy" />
                  )}
                </div>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="hv2-testimonial__controls">
          <button type="button" className="hv2-round" onClick={() => go(-1)} aria-label="Previous testimonial">
            <i className="bi bi-arrow-left" aria-hidden="true" />
          </button>
          <button type="button" className="hv2-round hv2-round--solid" onClick={() => go(1)} aria-label="Next testimonial">
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </button>
          <div className="hv2-dots">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={i === index ? 'is-active' : undefined}
                onClick={() => setState([i, i > index ? 1 : -1])}
                aria-label={`Show testimonial ${i + 1} of ${items.length}`}
                aria-current={i === index}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

const CTA = {
  brands: {
    title: [['Have questions about'], ['our platform?', 'bold']],
    text: "We'll be pleased to walk you through the platform with one of our product consultants.",
    link: { label: 'Request a demo', to: DEMO_URL },
  },
  creators: {
    title: [['Ready to work with'], ['top brands?', 'bold']],
    text: 'Create your free creator profile and start applying to brand campaigns today.',
    link: { label: 'Join as a creator', to: APP_URL, target: '_blank' },
  },
};

export const FinalCta = ({ audience = 'brands' }) => {
  const cta = CTA[audience];
  return (
  <section className="hv2-cta">
    <svg className="hv2-cta__wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 70 C 320 0, 640 130, 980 60 S 1340 20, 1440 50 V120 H0 Z" />
    </svg>
    <motion.div className="container hv2-cta__inner" variants={stagger(0.12)} {...inView}>
      <SplitTitle tone="white" lines={cta.title} />
      <motion.div className="hv2-cta__side" variants={fadeUp}>
        <p>{cta.text}</p>
        <PillLink to={cta.link.to} target={cta.link.target} variant="white">
          {cta.link.label}
        </PillLink>
      </motion.div>
    </motion.div>
  </section>
  );
};
