'use client';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

/**
 * H, Morphing blob: the centre is a soft organic shape that slowly changes, with a
 * pink-to-blue outline, and the logos ride in pill chips (wide wordmarks fit better).
 */
const MorphBlob = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];

  return (
    <div className={`hv2-hub hv2-hub--morph${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-morph__glow" aria-hidden="true" />
      <div className="hv2-hub__ring" aria-hidden="true" />
      <div className="hv2-morph__outline" aria-hidden="true" />

      <div className="hv2-hub__core hv2-morph__core" aria-live="polite">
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

      <ul className="hv2-hub__orbit" aria-label="Brands we have run campaigns for">
        {HUB_ITEMS.map((it, i) => (
          <li key={it.id} style={{ '--hv2-angle': `${(360 / HUB_ITEMS.length) * i}deg` }}>
            <button className={`hv2-hub__brand hv2-morph__pill${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <BrandLogo item={it} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MorphBlob;
