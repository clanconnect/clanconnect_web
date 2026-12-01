'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, animate, useInView, useReducedMotion } from 'framer-motion';
import { Link } from '@/lib/router';
import { optimizedImg } from '@/components/ui/Img';
import { trustedBrands, features, stats, DEMO_URL } from './content';
import { fadeUp, stagger, inView } from './motion';
import { SplitTitle, PillLink } from './Title';

// Auto-scrolling logo strip (CSS marquee), like the live homepage. The list is
// rendered twice so the loop is seamless; the copy is hidden from screen readers.
// Pauses on hover; under reduced motion it becomes a plain horizontal scroller.
export const TrustedBy = () => (
  <motion.section className="hv2-trusted container" variants={stagger(0.08)} {...inView}>
    <motion.p className="hv2-trusted__label" variants={fadeUp}>
      Trusted by:
    </motion.p>
    <motion.div className="hv2-trusted__viewport" variants={fadeUp}>
      <div className="hv2-trusted__track" style={{ '--hv2-logo-count': trustedBrands.length }}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="hv2-trusted__logos" aria-hidden={copy === 1 || undefined}>
            {trustedBrands.map((b) => (
              <li key={b.key}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  {...optimizedImg(b.src, 130, { srcSet: b.srcSet })}
                  alt={copy === 1 ? '' : b.title}
                  width={130}
                  height={52}
                  decoding="async"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </motion.div>
  </motion.section>
);

// Framer Motion: staggered reveal on scroll.
export const WhyClanConnect = () => (
  <section className="hv2-why container">
    <motion.div className="hv2-why__head" variants={stagger(0.1)} {...inView}>
      <div>
        <SplitTitle lines={[['For Brands &'], ['Advertisers', 'bold']]} />
      </div>
      <motion.div className="hv2-why__intro" variants={fadeUp}>
        <PillLink to={DEMO_URL} variant="outline">
          Request a demo
        </PillLink>
      </motion.div>
    </motion.div>

    <motion.ul className="hv2-features" variants={stagger(0.15, 0.1)} {...inView}>
      {features.map((f) => (
        <motion.li key={f.key} className="hv2-feature" variants={fadeUp}>
          <span className="hv2-feature__icon">
            <i className={`bi ${f.icon}`} aria-hidden="true" />
          </span>
          <div>
            <h3>{f.title}</h3>
            <p>
              {f.text}
              {f.link && (
                <>
                  {' '}
                  <Link to={f.link.to}>{f.link.label}</Link>
                </>
              )}
            </p>
          </div>
        </motion.li>
      ))}
    </motion.ul>
  </section>
);

// Framer Motion: count-up once the number scrolls into view.
export const CountUp = ({ value, prefix, suffix, format = false, className = 'hv2-stat__value' }) => {
  const show = (v) => (format ? v.toLocaleString('en-IN') : v);
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!seen) return undefined;
    if (reduce) {
      setN(value);
      return undefined;
    }
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [seen, reduce, value]);

  return (
    <span ref={ref} className={className} aria-label={`${prefix}${show(value)}${suffix}`}>
      {prefix}
      {show(n)}
      {suffix}
    </span>
  );
};

export const Stats = () => (
  <section className="container">
    <motion.ul className="hv2-stats" variants={stagger(0.12)} {...inView}>
      {stats.map((s) => (
        <motion.li key={s.label} className="hv2-stat" variants={fadeUp}>
          <CountUp {...s} />
          <span className="hv2-stat__label">{s.label}</span>
        </motion.li>
      ))}
    </motion.ul>
  </section>
);
