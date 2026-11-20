'use client';
import { Link } from '@/lib/router';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

/**
 * F, Phone reel: the centre is a phone. It shows a ClanConnect splash screen until a
 * brand is hovered or tapped, then plays that campaign as a (generic, unbranded) reel:
 * brand handle, views and a link to the case study. Logos orbit the phone.
 */
const PhoneReel = () => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];

  return (
    <div className={`hv2-hub hv2-hub--phone${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-hero__blob" aria-hidden="true" />
      <div className="hv2-hub__ring" aria-hidden="true" />

      <div className="hv2-phone">
        <div className="hv2-phone__screen" aria-live="polite">
          <CenterSwap item={item}>
            {(it) => (
              <>
                <div className="hv2-phone__top">
                  <span className="hv2-phone__avatar">
                    <BrandLogo item={it} />
                  </span>
                  <span>
                    <strong>{it.brand}</strong>
                    <small>Paid partnership</small>
                  </span>
                </div>
                <ul className="hv2-phone__side" aria-hidden="true">
                  <li><i className="bi bi-heart-fill" /></li>
                  <li><i className="bi bi-chat-fill" /></li>
                  <li><i className="bi bi-send-fill" /></li>
                </ul>
                <Link to={it.href} className="hv2-phone__cta">
                  <span>
                    <strong>{it.views}</strong> views
                  </span>
                  <span>
                    See case study <i className="bi bi-arrow-right" aria-hidden="true" />
                  </span>
                </Link>
              </>
            )}
          </CenterSwap>
        </div>
        <span className="hv2-phone__notch" aria-hidden="true" />
      </div>

      <ul className="hv2-hub__orbit" aria-label="Brands we have run campaigns for">
        {HUB_ITEMS.map((it, i) => (
          <li key={it.id} style={{ '--hv2-angle': `${(360 / HUB_ITEMS.length) * i + 22.5}deg` }}>
            <button className={`hv2-hub__brand${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <BrandLogo item={it} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PhoneReel;
