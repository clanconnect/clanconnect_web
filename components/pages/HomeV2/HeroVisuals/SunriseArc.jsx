'use client';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

/**
 * L, Sunrise arc: the ClanConnect disc sits low like a rising sun, and the logos travel
 * over it along an arc, fading in on one side and out on the other. The orbit is a full
 * circle in a clipped "sky", so logos below the horizon are hidden and can't be hovered.
 */
const SunriseArc = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];

  return (
    <div className={`hv2-hub hv2-hub--sun${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-sun__glow" aria-hidden="true" />

      <div className="hv2-sun__sky">
        <div className="hv2-sun__frame">
          <div className="hv2-hub__ring" aria-hidden="true" />
          <ul className="hv2-hub__orbit" aria-label="Brands we have run campaigns for">
            {HUB_ITEMS.map((it, i) => (
              <li key={it.id} style={{ '--hv2-angle': `${(360 / HUB_ITEMS.length) * i}deg` }}>
                <button className={`hv2-hub__brand${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
                  <BrandLogo item={it} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="hv2-hub__core hv2-sun__core" aria-live="polite">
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
    </div>
  );
};

export default SunriseArc;
