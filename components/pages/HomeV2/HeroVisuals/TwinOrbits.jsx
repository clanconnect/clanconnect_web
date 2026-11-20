'use client';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

// Alternate brands between the two rings, keeping each one's index for the shared state.
const RINGS = [
  { key: 'inner', items: HUB_ITEMS.map((it, i) => [it, i]).filter(([, i]) => i % 2 === 0) },
  { key: 'outer', items: HUB_ITEMS.map((it, i) => [it, i]).filter(([, i]) => i % 2 === 1) },
];

/**
 * E, Twin orbits: two rings of logos turning in opposite directions around the
 * ClanConnect logo, like a small solar system. The outer ring is offset by half a step
 * so no two logos line up.
 */
const TwinOrbits = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];

  return (
    <div className={`hv2-hub hv2-hub--twin${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-hero__blob" aria-hidden="true" />
      <div className="hv2-twin__track hv2-twin__track--inner" aria-hidden="true" />
      <div className="hv2-twin__track hv2-twin__track--outer" aria-hidden="true" />

      <div className="hv2-hub__core" aria-live="polite">
        <CenterSwap item={item}>
          {(it) => (
            <Link to={it.href} className="hv2-hub__caption">
              <strong>{it.brand}</strong>
              <span>
                {it.views} views <i className="bi bi-arrow-right" aria-hidden="true" />
              </span>
            </Link>
          )}
        </CenterSwap>
      </div>

      {RINGS.map((ring, r) => (
        <ul
          key={ring.key}
          className={`hv2-hub__orbit hv2-twin__${ring.key}`}
          aria-label={r === 0 ? 'Brands we have run campaigns for' : undefined}
        >
          {ring.items.map(([it, i], k) => (
            <li key={it.id} style={{ '--hv2-angle': `${(360 / ring.items.length) * (k + r * 0.5)}deg` }}>
              <button className={`hv2-hub__brand${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
                <BrandLogo item={it} />
              </button>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
};

export default TwinOrbits;
