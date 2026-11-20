'use client';
import { MotionConfig } from 'framer-motion';
import { Link } from '@/lib/router';
import { PricingCards } from '..';
import BothAudiences from './BothAudiences';
import PlanTable from './PlanTable';
import FreeVsPremium from './FreeVsPremium';
import PlanFinder from './PlanFinder';
import SpotlightRows from './SpotlightRows';
import GrowthPath from './GrowthPath';

// Layout previews of the pricing page, at /pricing/preview/a-g (noindex). A is the live
// page. Pick one, make it the default in ../index.jsx, then delete this folder and the
// preview route.
export const VARIANTS = {
  a: { name: 'Cards + compare', Page: PricingCards },
  b: { name: 'Both audiences', Page: BothAudiences },
  c: { name: 'Plan table', Page: PlanTable },
  d: { name: 'Free vs Premium', Page: FreeVsPremium },
  e: { name: 'Plan finder', Page: PlanFinder },
  f: { name: 'Spotlight + rows', Page: SpotlightRows },
  g: { name: 'Growth path', Page: GrowthPath },
};

const PricingVariant = ({ variant, className = '' }) => {
  const { Page } = VARIANTS[variant];
  return (
    <MotionConfig reducedMotion="user">
      <main className={`hv2 pv2 pvx-${variant} ${className}`}>
        <Page />
      </main>
      <nav className="nvx-switch" aria-label="Design variations">
        <span>Pricing</span>
        {Object.entries(VARIANTS).map(([key, v]) => (
          <Link key={key} to={`/pricing/preview/${key}`} className={key === variant ? 'is-on' : undefined} aria-current={key === variant ? 'page' : undefined}>
            <strong>{key.toUpperCase()}</strong> {v.name}
          </Link>
        ))}
        <Link to="/pricing">Current</Link>
      </nav>
    </MotionConfig>
  );
};

export default PricingVariant;
