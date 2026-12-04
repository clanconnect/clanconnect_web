'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from '@/lib/router';
import { EASE } from '../motion';
import { HUB_ITEMS, useCampaignHub, BrandLogo, CenterSwap } from '../heroHub';

/**
 * Hero visual: an orbit ring of brand logos plus a floating card with the hovered campaign's
 * numbers (views, engagement, creators) from the case study. With nothing hovered, the
 * card invites the visitor to pick a brand. `children` adds extra layers (see WorkflowNotes).
 */
const StatsCard = ({ children }) => {
  const { active, chipProps, rootProps } = useCampaignHub();
  const item = active == null ? null : HUB_ITEMS[active];

  return (
    <div className={`hv2-hub hv2-hub--stats${active != null ? ' is-paused' : ''}`} {...rootProps}>
      <div className="hv2-hero__blob" aria-hidden="true" />
      <div className="hv2-hub__ring" aria-hidden="true" />

      <div className="hv2-hub__core">
        <CenterSwap item={item} />
      </div>

      <ul className="hv2-hub__orbit" aria-label="Brands we have run campaigns for">
        {HUB_ITEMS.map((it, i) => (
          <li key={it.id} style={{ '--hv2-angle': `${(360 / HUB_ITEMS.length) * i}deg` }}>
            <button className={`hv2-hub__brand${active === i ? ' is-active' : ''}`} {...chipProps(i)}>
              <BrandLogo item={it} />
            </button>
          </li>
        ))}
      </ul>

      <div className="hv2-stats-card" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item ? item.id : 'hint'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {item ? (
              <>
                <div className="hv2-stats-card__head">
                  <span className="hv2-stats-card__logo">
                    <BrandLogo item={item} />
                  </span>
                  <small>{item.category}</small>
                </div>
                <dl>
                  <div>
                    <dt>Views</dt>
                    <dd>{item.views}</dd>
                  </div>
                  {item.engagement && (
                    <div>
                      <dt>Engagement</dt>
                      <dd>{item.engagement}</dd>
                    </div>
                  )}
                  {item.creators && (
                    <div>
                      <dt>Creators</dt>
                      <dd>{item.creators}</dd>
                    </div>
                  )}
                </dl>
                <Link to={item.href} className="hv2-stats-card__link" aria-label={`Read the ${item.brand} case study`}>
                  <span>Read the case study</span> <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <div className="hv2-stats-card__hint">
                <i className="bi bi-hand-index-thumb" aria-hidden="true" />
                <span>
                  {/* "Tap" on touch screens, "Hover" with a mouse (picked in CSS by hover support). */}
                  <strong>
                    <span className="hv2-stats-card__verb--hover">Hover</span>
                    <span className="hv2-stats-card__verb--tap">Tap</span> a brand
                  </strong>
                  to see its campaign results
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {children}
    </div>
  );
};

export default StatsCard;
