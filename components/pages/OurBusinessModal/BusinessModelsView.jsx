'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import Slider from 'react-slick';
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from 'framer-motion';
import { Link } from '@/lib/router';
import { SplitTitle, PillLink } from '../HomeV2/Title';
import { EASE, fadeUp, stagger, inView } from '../HomeV2/motion';
import { models, hero, prepaid, selfServed, managed } from './content';
import { optimizedImg } from '@/components/ui/Img';

/**
 * Business models page, built from the same pieces as the other redesigned pages: hero
 * like Blogs/News, filter chips like Case Studies (.csv-filters), two-line section titles
 * (.bv2-list__head), one dark feature card (.csv-feature) and roomy light cards.
 * Presentation only: OurBusinessModalBrands keeps data loading, Buy now and the forms.
 * Page styles are .bm2-* in pages/_business-models-v2.scss.
 */

const inr = (n) => (n || n === 0 ? `₹${Number(n).toLocaleString('en-IN')}` : 'N/A');
const shortInr = (n) => (!n ? '' : n >= 100000 ? `₹${n / 100000}L` : `₹${n / 1000}K`);
const isRegional = (type) => type === 'Hometown Hero';

const badgeOf = (p) =>
  (p.best_value === 'true' && 'Best value') || (p.best_seller === 'true' && 'Best seller') || (p.most_popular === 'true' && 'Most popular') || null;

// Inline text with optional links: ['Text ', { to, text }, '.']
const Rich = ({ parts }) =>
  (Array.isArray(parts) ? parts : [parts]).map((p, i) =>
    typeof p === 'string' ? (
      <Fragment key={i}>{p}</Fragment>
    ) : (
      <Link key={i} to={p.to}>
        {p.text}
      </Link>
    )
  );

/** Chip row (Case Studies style) with a sliding dark pill. */
const Chips = ({ id, label, items, active, render }) => (
  <div className="csv-filters bm2-chips" role="toolbar" aria-label={label}>
    <LayoutGroup id={id}>
      {items.map((it) => {
        const on = it.key === active;
        return render(
          it,
          on,
          <>
            {on && <motion.span layoutId={`${id}-pill`} className="csv-filters__pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
            <span className="csv-filters__label">{it.label}</span>
            {it.count && <span className="csv-filters__count">{it.count}</span>}
          </>
        );
      })}
    </LayoutGroup>
  </div>
);

// ---------------------------------------------------------------------------

const Hero = ({ active }) => (
  <section className="bm2-hero">
    <motion.div className="container" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
      <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
        {hero.eyebrow}
      </motion.span>
      <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
      <motion.p className="bm2-hero__text" variants={fadeUp}>
        We offer flexible business models for <strong>Brands and Agencies</strong> to suit your influencer marketing needs. Choose
        the one that fits your goals.
      </motion.p>
      <motion.div variants={fadeUp}>
        <Chips
          id="bm2-models"
          label="Business models"
          active={active}
          items={models.map((m) => ({ key: m.id, label: m.short || m.name }))}
          render={(it, on, inner) => (
            <Link key={it.key} to={`/our_business_models/${it.key}`} className={on ? 'is-active' : undefined} aria-current={on ? 'page' : undefined}>
              {inner}
            </Link>
          )}
        />
      </motion.div>
    </motion.div>
  </section>
);

/** Section heading: two-line title on the left, a short line (or figure) on the right. */
const Head = ({ id, lines, children }) => (
  <motion.div className="bv2-list__head bm2-head" variants={stagger(0.1)} {...inView}>
    <SplitTitle id={id} lines={lines} />
    {children && (
      <motion.div className="bm2-head__aside" variants={fadeUp}>
        {children}
      </motion.div>
    )}
  </motion.div>
);

// ---------------------------------------------------------------------------
// 1. Prepaid packages

const PlanCard = ({ plan, i, onBuy, formatViews }) => {
  const badge = badgeOf(plan);
  const mix = ['nano', 'micro', 'macro', 'mega'].filter((k) => plan[k]).map((k) => `${plan[k]} ${k}`);
  return (
    <motion.div
      className={`bm2-plan${badge ? ' is-flagged' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay: 0.1 + i * 0.1 } }}
    >
      {badge && <span className="bm2-plan__badge">{badge}</span>}
      <h3>{plan.plan_name}</h3>
      <p className="bm2-plan__desc">{plan.description}</p>
      <dl className="csv-metrics bm2-plan__metrics">
        <div>
          <dt>Influencers</dt>
          <dd>{plan.total_influencers}</dd>
        </div>
        <div>
          <dt>Committed views</dt>
          <dd>{formatViews(plan.committed_views)}</dd>
        </div>
        <div>
          <dt>Campaign CPV</dt>
          <dd>{plan.campaign_cpv} paisa</dd>
        </div>
      </dl>
      <p className="bm2-plan__mix">
        {isRegional(plan.package_type) ? 'Regional' : 'Pan India'} · {mix.join(', ')}
      </p>
      <div className="bm2-plan__foot">
        <p className="bm2-plan__price">
          {inr(plan.net_amount)} <small>excl. taxes</small>
        </p>
        <button type="button" className="hv2-pill hv2-pill--dark" onClick={() => onBuy(plan)}>
          Buy now <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
};

// Desktop shows two plans side by side; below 992px, one at a time.
const DESKTOP = '(min-width: 992px)';
const useMedia = (query) => {
  const [match, setMatch] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return match;
};

/**
 * The chosen package's plans in a react-slick carousel: two per view on desktop, one on
 * tablet/mobile. Prev/next and a "1 / 3" counter sit below, shown only when there is more
 * than fits.
 */
const PlanCarousel = ({ plans, onBuy, formatViews }) => {
  const slider = useRef(null);
  const desktop = useMedia(DESKTOP);
  const perView = desktop ? 2 : 1;
  const [index, setIndex] = useState(0);
  const pages = Math.max(plans.length - perView + 1, 1);
  const scrollable = plans.length > perView;

  // A different breakpoint can leave the index past the end: snap back to the start.
  useEffect(() => {
    setIndex(0);
    slider.current?.slickGoTo(0, true);
  }, [perView]);

  const settings = {
    arrows: false,
    dots: false,
    infinite: false,
    speed: 550,
    slidesToShow: perView,
    slidesToScroll: 1,
    swipeToSlide: true,
    beforeChange: (_, next) => setIndex(next),
  };

  return (
    <div className="bm2-carousel">
      <Slider ref={slider} {...settings}>
        {plans.map((plan, i) => (
          <div key={plan.plan_id || plan.plan_name} className="bm2-carousel__slide">
            <PlanCard plan={plan} i={i} onBuy={onBuy} formatViews={formatViews} />
          </div>
        ))}
      </Slider>
      {scrollable && (
        <div className="bm2-carousel__nav">
          <span className="bm2-carousel__count" aria-live="polite">
            {index + 1} / {pages}
          </span>
          <button type="button" className="bm2-carousel__btn" onClick={() => slider.current?.slickPrev()} disabled={index === 0} aria-label="Previous plan">
            <i className="bi bi-arrow-left" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="bm2-carousel__btn"
            onClick={() => slider.current?.slickNext()}
            disabled={index >= pages - 1}
            aria-label="Next plan"
          >
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

const Prepaid = ({ packageTypes, packagePlans, activePackage, onSelectPackage, onBuy, onConnect, caseStudies, formatViews }) => {
  const current = activePackage || packageTypes?.[0];
  const plans = (packagePlans || []).filter((p) => p.package_type === current?.package_type);

  return (
    <>
      <section className="container bm2-section">
        <Head id="bm2-prepaid-title" lines={prepaid.heading}>
          <p>{prepaid.lines[0]}</p>
        </Head>

        {packageTypes ? (
          <Chips
            id="bm2-packs"
            label="Packages"
            active={current?.package_type}
            items={packageTypes.map((p) => ({
              key: p.package_type,
              label: p.package_type,
              count: isRegional(p.package_type) ? 'Regional' : shortInr(p.net_amount),
            }))}
            render={(it, on, inner) => (
              <button
                key={it.key}
                type="button"
                aria-pressed={on}
                className={on ? 'is-active' : undefined}
                onClick={(e) => {
                  if (!on) onSelectPackage(it.key);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }}
              >
                {inner}
              </button>
            )}
          />
        ) : (
          <div className="bm2-chips bm2-skeleton" aria-hidden="true" />
        )}

        {/* The chosen package: the page's one dark feature card. */}
        <AnimatePresence mode="wait" initial={false}>
          {current && (
            <motion.article
              key={current.package_type}
              className="csv-feature bm2-feature"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
            >
              <div className="bm2-feature__copy">
                <span className="csv-feature__badge">
                  <i className="bi bi-box-seam" aria-hidden="true" /> Package
                </span>
                <h2>{current.package_type}</h2>
                <p className="bm2-feature__price">{isRegional(current.package_type) ? 'Regional focus' : inr(current.net_amount)}</p>
                <p className="bm2-feature__desc">{current.package_description}</p>
              </div>
              {current.package_image && (
                <motion.div
                  className="bm2-feature__art"
                  initial={{ opacity: 0, y: 40, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, ease: EASE, delay: 0.1 } }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...optimizedImg(current.package_image, 600, { remote: true })} alt="" />
                </motion.div>
              )}
            </motion.article>
          )}
        </AnimatePresence>

        {packagePlans ? (
          // Keyed by package so the carousel starts from the first plan on every switch.
          <PlanCarousel key={current?.package_type} plans={plans} onBuy={onBuy} formatViews={formatViews} />
        ) : (
          <div className="bm2-plans" aria-hidden="true">
            <div className="bm2-plan bm2-skeleton" />
            <div className="bm2-plan bm2-skeleton" />
          </div>
        )}

        <motion.div className="bm2-help" variants={fadeUp} {...inView}>
          <p>
            Not sure which package fits? <span>Terms &amp; Conditions apply*</span>
          </p>
          <button type="button" className="hv2-pill hv2-pill--outline" onClick={onConnect}>
            Connect with us <i className="bi bi-arrow-up-right" aria-hidden="true" />
          </button>
        </motion.div>
      </section>

      {caseStudies?.length > 0 && (
        <section className="container bm2-section" aria-labelledby="bm2-cases-title">
          <Head id="bm2-cases-title" lines={[['View'], ['campaigns', 'bold']]}>
            <PillLink to="/case_studies" variant="outline">
              All case studies
            </PillLink>
          </Head>
          <motion.ul className="bm2-cases" variants={stagger(0.12)} {...inView}>
            {caseStudies.map((c) => (
              <motion.li key={c.id} variants={fadeUp}>
                <Link to={`/case_studies/case_study_detail/${c.id}`} target="_blank" className="bm2-case">
                  <span className="bm2-case__media">
                    {c.images?.[0]?.img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img {...optimizedImg(c.images[0].img, 640, { cover: 400 })} alt="" loading="lazy" />
                    )}
                    {c.logoImg && (
                      <span className="csv-card__logo">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img {...optimizedImg(c.logoImg, 60)} alt={c.title} loading="lazy" />
                      </span>
                    )}
                  </span>
                  <dl className="csv-metrics bm2-case__metrics">
                    {c.views && (
                      <div>
                        <dt>Views</dt>
                        <dd>{c.views}</dd>
                      </div>
                    )}
                    {c.engagementRate && (
                      <div>
                        <dt>Engagement</dt>
                        <dd>{c.engagementRate}</dd>
                      </div>
                    )}
                    {c.cpv && (
                      <div>
                        <dt>Cost per view</dt>
                        <dd>₹{c.cpv}</dd>
                      </div>
                    )}
                    {c.influencersCount && (
                      <div>
                        <dt>Creators</dt>
                        <dd>{c.influencersCount}</dd>
                      </div>
                    )}
                  </dl>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </section>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2-4. Self-served models

const SelfServed = ({ m }) => (
  <section className="container bm2-section">
    <Head lines={m.heading}>
      <p className="bm2-figure">
        <strong>{m.badge.value}</strong>
        <span>{m.badge.label}</span>
      </p>
    </Head>

    <motion.p className="bm2-lead" variants={fadeUp} {...inView}>
      {m.intro}
    </motion.p>

    <motion.h3 className="bm2-subhead" variants={fadeUp} {...inView}>
      {m.featuresTitle}
    </motion.h3>
    <motion.ul className="bm2-features" variants={stagger(0.07)} {...inView}>
      {m.features.map((f) => (
        <motion.li key={f} variants={fadeUp}>
          <i className="bi bi-check-lg" aria-hidden="true" />
          <span>{f}</span>
        </motion.li>
      ))}
    </motion.ul>

    {m.terms && (
      <motion.div className="bm2-terms" variants={fadeUp} {...inView}>
        <h3 className="bm2-subhead">Terms &amp; conditions</h3>
        <ol>
          {m.terms.map((t, i) => (
            <li key={i}>
              <Rich parts={t} />
            </li>
          ))}
        </ol>
      </motion.div>
    )}

    {m.link && (
      <motion.div className="bm2-cta" variants={fadeUp} {...inView}>
        <PillLink to={m.link.to}>{m.link.text}</PillLink>
      </motion.div>
    )}
  </section>
);

// 5. Managed services
const Managed = () => (
  <section className="container bm2-section">
    <Head lines={managed.heading} />
    <motion.ul className="bm2-options" variants={stagger(0.1)} {...inView}>
      {managed.options.map((o) => (
        <motion.li key={o.title} className="bm2-option" variants={fadeUp}>
          <span className="bm2-option__icon" aria-hidden="true">
            <i className={`bi ${o.icon}`} />
          </span>
          <h3>{o.title}</h3>
          <p>{o.text}</p>
        </motion.li>
      ))}
    </motion.ul>
    <motion.p className="bm2-note" variants={fadeUp} {...inView}>
      {managed.note}
    </motion.p>
  </section>
);

// ---------------------------------------------------------------------------

const BusinessModelsView = ({ activeTab, className = '', ...prepaidProps }) => (
  <MotionConfig reducedMotion="user">
    <main className={`hv2 bm2 ${className}`}>
      <Hero active={activeTab} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }}
          exit={{ opacity: 0, y: -16, transition: { duration: 0.2 } }}
        >
          {activeTab === 1 && <Prepaid {...prepaidProps} />}
          {selfServed[activeTab] && <SelfServed m={selfServed[activeTab]} />}
          {activeTab === 5 && <Managed />}
        </motion.div>
      </AnimatePresence>
    </main>
  </MotionConfig>
);

export default BusinessModelsView;
