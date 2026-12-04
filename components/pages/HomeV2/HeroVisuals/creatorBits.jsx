'use client';
import { optimizedImg } from '@/components/ui/Img';
import { CREATORS } from './live';

// Small UI pieces for the creator hero variants (S-V): the four things creators do on
// ClanConnect, as in the creator headline (brand deals, affiliate revenue, DM automation,
// storefront) and the Zap copy in content.js. Illustrative screens only: no made-up numbers.

export const FEATURES = [
  { key: 'campaigns', label: 'Brand campaigns', icon: 'bi-megaphone-fill', color: '#8b5cf6' },
  { key: 'dm', label: 'DM automation', icon: 'bi-lightning-charge-fill', color: '#1592e0' },
  { key: 'affiliate', label: 'Affiliate links', icon: 'bi-link-45deg', color: '#ff4f6d' },
  { key: 'store', label: 'Your storefront', icon: 'bi-bag-heart-fill', color: '#f5a623' },
];

// Stand-in products for the storefront: an icon on a soft tile.
export const PRODUCTS = [
  { icon: 'bi-sunglasses', bg: '#ffe4ef', fg: '#e8318a' },
  { icon: 'bi-headphones', bg: '#e3f2fd', fg: '#1592e0' },
  { icon: 'bi-smartwatch', bg: '#ede7fe', fg: '#8b5cf6' },
  { icon: 'bi-handbag-fill', bg: '#fff3dc', fg: '#d98a00' },
];

export const Face = ({ src = CREATORS[0], px = 60, className = 'hv2-cx__face' }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img {...optimizedImg(src, px)} alt="" className={className} />
);

/** A follower's keyword comment, then Zap's automatic DM reply with a link card. */
export const DmChat = ({ follower = CREATORS[3], compact = false }) => (
  <div className={`hv2-cx-dm${compact ? ' hv2-cx-dm--compact' : ''}`}>
    <div className="hv2-cx-dm__row hv2-cx-dm__row--in">
      <Face src={follower} px={40} />
      <span className="hv2-cx-dm__bubble">
        <small>Commented on your reel</small>
        LINK <i className="bi bi-fire" />
      </span>
    </div>
    <span className="hv2-cx-dm__typing">
      <i />
      <i />
      <i />
    </span>
    <div className="hv2-cx-dm__row hv2-cx-dm__row--out">
      <span className="hv2-cx-dm__bubble hv2-cx-dm__bubble--out">
        Here&apos;s the link you asked for <i className="bi bi-hand-index-thumb-fill" />
        <span className="hv2-cx-dm__link">
          <i className="bi bi-bag-heart-fill" /> Shop my picks
        </span>
      </span>
    </div>
    <span className="hv2-cx-dm__zap">
      <i className="bi bi-lightning-charge-fill" /> Sent automatically by Zap
    </span>
  </div>
);

/** An affiliate link, then the notifications it brings in. */
export const AffiliateFeed = () => (
  <div className="hv2-cx-aff">
    <div className="hv2-cx-aff__link">
      <i className="bi bi-link-45deg" />
      <span>Your affiliate link</span>
      <em>
        <i className="bi bi-copy" /> Copied
      </em>
    </div>
    {[
      { icon: 'bi-cursor-fill', text: 'New click on your link', c: '#1592e0' },
      { icon: 'bi-bag-check-fill', text: 'Sale via your link', c: '#22b573' },
      { icon: 'bi-cash-coin', text: 'Commission earned', c: '#f5a623' },
    ].map((n, k) => (
      <div key={n.text} className="hv2-cx-aff__note" style={{ '--k': k }}>
        <i className={`bi ${n.icon}`} style={{ background: n.c }} />
        {n.text}
      </div>
    ))}
  </div>
);

/** A brand invite (real brand logo) that gets accepted. */
export const CampaignInvite = ({ item }) => (
  <div className="hv2-cx-inv">
    <div className="hv2-cx-inv__head">
      <span className="hv2-cx-inv__logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(item.logo, 80, { srcSet: item.logoSrcSet })} alt="" />
      </span>
      <span>
        <strong>{item.brand}</strong>
        <small>invited you to a campaign</small>
      </span>
    </div>
    <div className="hv2-cx-inv__brief">
      <span>
        <i className="bi bi-camera-reels-fill" /> Reel
      </span>
      <span>
        <i className="bi bi-phone-fill" /> Stories
      </span>
      <span>
        <i className="bi bi-file-earmark-text-fill" /> Brief
      </span>
    </div>
    <span className="hv2-cx-inv__btn">
      <span>Accept</span>
      <span>
        <i className="bi bi-check-lg" /> Accepted
      </span>
    </span>
  </div>
);

/** A creator storefront: header and product tiles popping in. */
export const Storefront = ({ face = CREATORS[0] }) => (
  <div className="hv2-cx-store">
    <div className="hv2-cx-store__head">
      <Face src={face} px={60} />
      <span>
        <strong>Shop my picks</strong>
        <small>Zap Storefront</small>
      </span>
    </div>
    <div className="hv2-cx-store__grid">
      {PRODUCTS.map((p, k) => (
        <span key={p.icon} className="hv2-cx-store__tile" style={{ '--k': k, background: p.bg, color: p.fg }}>
          <i className={`bi ${p.icon}`} />
          <b>
            <i className="bi bi-heart-fill" />
          </b>
        </span>
      ))}
    </div>
    <span className="hv2-cx-store__toast">
      <i className="bi bi-bag-check-fill" /> New order
    </span>
  </div>
);
