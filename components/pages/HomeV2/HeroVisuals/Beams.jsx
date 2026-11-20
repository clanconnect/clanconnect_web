'use client';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

/**
 * D, Connection beams: like the orbit ring, but every brand is wired to the ClanConnect
 * logo by a beam with dots flowing inward. The hovered brand's beam lights up.
 * Beams and logos spin together (same CSS animation), so they stay lined up.
 */
const Beams = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];
  const angle = (i) => ({ '--hv2-angle': `${(360 / HUB_ITEMS.length) * i}deg`, '--hv2-i': i });

  return (
    <div className={`hv2-hub hv2-hub--beams${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-hero__blob" aria-hidden="true" />

      <div className="hv2-beams" aria-hidden="true">
        {HUB_ITEMS.map((it, i) => (
          <span key={it.id} className={`hv2-beams__spoke${active === i ? ' is-active' : ''}`} style={angle(i)} />
        ))}
      </div>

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

      <ul className="hv2-hub__orbit" aria-label="Brands we have run campaigns for">
        {HUB_ITEMS.map((it, i) => (
          <li key={it.id} style={angle(i)}>
            <button className={`hv2-hub__brand${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <BrandLogo item={it} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Beams;
