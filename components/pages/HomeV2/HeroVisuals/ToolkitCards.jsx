'use client';
import { HUB_ITEMS } from '../heroHub';
import { CREATORS } from './live';
import { FEATURES, Face, DmChat, AffiliateFeed, CampaignInvite, Storefront } from './creatorBits';
import { useStep } from './live';

const TICK_MS = 1300;
const CARD_TICKS = 4; // each card replays every 4 ticks, one card per tick

/**
 * T, Toolkit cards: the creator in the middle, the four tools around them as live mini
 * cards, each replaying its own little story in turn (an automatic DM reply, affiliate
 * clicks and sales, a brand invite accepted, a storefront filling up). Dotted links carry
 * pulses from each card into the creator.
 */
const ToolkitCards = () => {
  const [ref, i] = useStep(CARD_TICKS * HUB_ITEMS.length * 100, TICK_MS, 200);
  const tick = Math.max(0, i);
  const run = (k) => Math.floor((tick + CARD_TICKS - k) / CARD_TICKS); // card k's replay count
  const brand = HUB_ITEMS[run(2) % HUB_ITEMS.length];

  const body = {
    dm: <DmChat compact />,
    affiliate: <AffiliateFeed />,
    campaigns: <CampaignInvite item={brand} />,
    store: <Storefront face={CREATORS[1]} />,
  };
  const ORDER = ['dm', 'affiliate', 'campaigns', 'store']; // tl, tr, bl, br

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-kit" aria-hidden="true">
      <div className="hv2-kit__glow" />

      <svg className="hv2-kit__links" viewBox="0 0 100 100">
        {['M 30 28 Q 40 44, 50 50', 'M 70 28 Q 60 44, 50 50', 'M 30 72 Q 40 56, 50 50', 'M 70 72 Q 60 56, 50 50'].map((d) => (
          <g key={d}>
            <path d={d} />
            <circle r="0.9" className="hv2-kit__pulse">
              <animateMotion dur="1.8s" repeatCount="indefinite" path={d} />
            </circle>
          </g>
        ))}
      </svg>

      <div className="hv2-kit__core">
        <span className="hv2-lo__pulse" />
        <Face src={CREATORS[1]} px={200} className="hv2-kit__face" />
        <span className="hv2-kit__you">
          <i className="bi bi-patch-check-fill" /> You
        </span>
      </div>

      {ORDER.map((key, k) => {
        const ft = FEATURES.find((x) => x.key === key);
        return (
          <div key={key} className={`hv2-kit__card hv2-kit__card--${k}`} style={{ '--c': ft.color }}>
            <span className="hv2-kit__tag">
              <i className={`bi ${ft.icon}`} /> {ft.label}
            </span>
            <div key={run(k)} className="hv2-kit__body">
              {body[key]}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ToolkitCards;
