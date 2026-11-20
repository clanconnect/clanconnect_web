'use client';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

/**
 * K, Hexagon: the centre and the logo chips are hexagons, echoing the geometry of the
 * ClanConnect mark, with the mark's pink-to-blue gradient as their edge.
 */
const Hexagon = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];

  return (
    <div className={`hv2-hub hv2-hub--hex${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-hero__blob" aria-hidden="true" />
      <div className="hv2-hub__ring" aria-hidden="true" />
      <div className="hv2-hex__edge" aria-hidden="true" />

      <div className="hv2-hub__core hv2-hex__core" aria-live="polite">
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
            <button className={`hv2-hub__brand hv2-hex__chip${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <span>
                <BrandLogo item={it} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Hexagon;
