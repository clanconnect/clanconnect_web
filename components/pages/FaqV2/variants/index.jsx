'use client';
import { MotionConfig } from 'framer-motion';
import { Link } from '@/lib/router';
import Centered from './Centered';
import Topics from './Topics';
import Docs from './Docs';

// Design previews of the FAQ page, at /faqs/preview/a|b|c (noindex). Pick one and it
// replaces FaqV2 on /faqs; then delete this folder and the preview route.
export const VARIANTS = {
  a: { name: 'Centred help centre', Page: Centered },
  b: { name: 'Topic cards first', Page: Topics },
  c: { name: 'Question + answer panel', Page: Docs },
};

const FaqVariant = ({ variant, className = '' }) => {
  const { Page } = VARIANTS[variant];
  return (
    <MotionConfig reducedMotion="user">
      <main className={`hv2 fq2 fqx-${variant} ${className}`}>
        <Page />
      </main>
      <nav className="nvx-switch" aria-label="Design variations">
        <span>Preview</span>
        {Object.entries(VARIANTS).map(([key, v]) => (
          <Link key={key} to={`/faqs/preview/${key}`} className={key === variant ? 'is-on' : undefined} aria-current={key === variant ? 'page' : undefined}>
            <strong>{key.toUpperCase()}</strong> {v.name}
          </Link>
        ))}
        <Link to="/faqs">Current</Link>
      </nav>
    </MotionConfig>
  );
};

export default FaqVariant;
