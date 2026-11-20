'use client';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Link } from '@/lib/router';
import { zapPlanFeatures, zapPlanHeading } from '@/core/utility/zapPlanFeatures';
import { SplitTitle, PillLink } from '../HomeV2/Title';
import { EASE, fadeUp, stagger, inView } from '../HomeV2/motion';
import { FinalCta } from '../HomeV2/Testimonials';
import { Item } from '../FaqV2';
import { usePricingPlans, isBasicRow, isTrialRow } from '../Pricing/usePricingPlans';
export { isBasicRow, isTrialRow };
import { AUDIENCES, DEFAULT_AUDIENCE, LOGIN_URL, hero, highlights, compare, notes, faq } from './content';

/**
 * Shared pieces of the pricing page and its layout previews (variants/).
 * Pricing page, in the redesign's shared look: home hero type and switch, home price
 * cards, the FAQ page's accordion and note, and the home closing CTA.
 * Plans come live from the API (usePricingPlans: geo pricing, fallback, Zap limits from
 * each plan's entitlements); this file only decides how they read.
 * Page styles are .pv2-* in pages/_pricing-v2.scss.
 */

const BILLING = { Monthly: 'monthly', Quarterly: 'quarterly', 'Half-Yearly': 'half-yearly', Annually: 'annually', 'Annual Plan': 'annually' };

// One shape for both audiences' cards.
export const toCard = (plan, audience, foreign) => {
  const basic = plan.isBasic || isBasicRow(plan);
  const trial = isTrialRow(plan);
  const sym = plan.currency_symbol || '₹';
  const num = (field) => Number(plan[`display_${field}`] ?? plan[field]);
  const money = (n) => `${sym}${n.toLocaleString(sym === '₹' ? 'en-IN' : 'en-US')}`;
  const discount = Number(plan.discount) || 0;
  const days = Number(plan.days) || 7;
  const taxes = audience === 'brand' || plan.gst_included === 'true' ? ' · inclusive of taxes' : '';
  const level = basic ? 'basic' : 'paid';

  let price;
  if (basic) price = { main: 'Free', note: 'Active by default until you upgrade' };
  else if (trial) price = { main: 'Free', suffix: `for ${days} days`, note: `No payment needed. Ends after ${days} days.` };
  else {
    const strike = num('subscription_amount');
    const amount = num('amount');
    const monthly = num('monthly_amount');
    price = {
      main: money(amount),
      strike: discount && strike && strike !== amount ? money(strike) : null,
      perMonth: monthly && plan.plan_type !== 'Monthly' ? `${money(monthly)}/month` : null,
      note: `Billed ${BILLING[plan.plan_type] || 'monthly'}${taxes}`,
    };
  }

  const zapName = basic ? 'Basic' : plan.plan_name;
  return {
    key: plan.plan_id || plan.id || plan.plan_name,
    name: basic ? 'Basic' : trial ? 'Free trial' : plan.plan_name,
    discount: !basic && !trial ? discount : 0,
    price,
    // The API's description is often just the billing line again; keep it only when it says more.
    description: !trial && !basic && plan.description && !/^\s*\(?billed/i.test(plan.description) ? plan.description : null,
    cta: basic ? 'Start free' : trial ? 'Start free trial' : audience === 'brand' ? 'Buy now' : 'Subscribe',
    highlights: audience === 'influencer' && foreign ? [] : highlights[audience][level],
    zap: { heading: zapPlanHeading(zapName), items: zapPlanFeatures(plan.entitlements, zapName) },
    paid: !basic && !trial,
    basic,
    trial,
    planType: plan.plan_type,
  };
};

export const Mark = ({ value }) =>
  value === true ? (
    <i className="bi bi-check-lg pv2-yes" role="img" aria-label="Included" />
  ) : value === false ? (
    <i className="bi bi-dash-lg pv2-no" role="img" aria-label="Not included" />
  ) : (
    <span className="pv2-val">{value}</span>
  );

// featured: the dark card. badge: its label (defaults to Best value when featured).
export const PlanCard = ({ card, featured, badge = featured ? 'Best value' : null }) => (
  <motion.article className={`pv2-card${featured ? ' pv2-card--featured' : ''}`} variants={fadeUp}>
    <div className="pv2-card__top">
      <h3>{card.name}</h3>
      {badge ? <span className="pv2-card__badge">{badge}</span> : card.discount > 0 && <span className="pv2-card__save">Save {card.discount}%</span>}
    </div>

    <div className="pv2-card__price">
      {card.price.strike && <s>{card.price.strike}</s>}
      <strong>{card.price.main}</strong>
      {card.price.suffix && <span>{card.price.suffix}</span>}
    </div>
    {card.price.perMonth && <p className="pv2-card__per">{card.price.perMonth}</p>}
    <p className="pv2-card__note">{card.price.note}</p>

    <Link className={`hv2-pill hv2-pill--${featured ? 'white' : card.paid ? 'dark' : 'outline'} pv2-card__cta`} to={LOGIN_URL}>
      {card.cta}
      <i className="bi bi-arrow-up-right" aria-hidden="true" />
    </Link>

    {card.description && <p className="pv2-card__desc">{card.description}</p>}

    {card.highlights.length > 0 && (
      <ul className="pv2-card__list">
        {card.highlights.map((h) => (
          <li key={h}>
            <i className="bi bi-check2-circle" aria-hidden="true" /> {h}
          </li>
        ))}
      </ul>
    )}

    {card.zap.items.length > 0 && (
      <div className="pv2-card__zap">
        <p>
          <i className="bi bi-lightning-charge-fill" aria-hidden="true" /> {card.zap.heading}
        </p>
        <ul className="pv2-card__list">
          {card.zap.items.map((z) => (
            <li key={z}>
              <i className="bi bi-check2" aria-hidden="true" /> {z}
            </li>
          ))}
        </ul>
      </div>
    )}
  </motion.article>
);

export const CompareTable = ({ table, bare = false }) => {
  const body = (
    <div className="pv2-table">
      <table>
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">Feature</span>
            </th>
            {table.columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        {table.groups.map((g) => (
          <tbody key={g.title}>
            <tr className="pv2-table__group">
              <th scope="colgroup" colSpan={table.columns.length + 1}>
                {g.title}
              </th>
            </tr>
            {g.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {r.values.map((v, i) => (
                  <td key={i}>
                    <Mark value={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
  // bare: just the table, for layouts that place it themselves.
  if (bare) return body;
  return (
    <section className="container pv2-compare" aria-labelledby="pv2-compare-title">
      <motion.div className="pv2-compare__head" variants={stagger(0.1)} {...inView}>
        <SplitTitle id="pv2-compare-title" size="md" lines={[['Compare'], ['plans', 'bold']]} />
      </motion.div>
      <motion.div variants={fadeUp} {...inView}>
        {body}
      </motion.div>
    </section>
  );
};

// Mirrors the tab in ?user_type= (shareable, as before) without adding history entries.
export const useAudienceParam = () => {
  const [audience, set] = useState(DEFAULT_AUDIENCE);
  useEffect(() => {
    const sync = () => {
      const v = new URLSearchParams(window.location.search).get('user_type')?.toLowerCase();
      if (AUDIENCES.some((a) => a.key === v)) set(v);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const setAudience = useCallback((next) => {
    set(next);
    const url = new URL(window.location.href);
    url.searchParams.set('user_type', next);
    window.history.replaceState(window.history.state, '', url);
  }, []);
  return [audience, setAudience];
};

// Cards for one audience: { cards, best, showCompare }. Best value = biggest discount.
export const usePlanCards = () => {
  const { brandPremium, brandFoc, influencerCards, influencerForeign } = usePricingPlans();
  const forAudience = (audience) => {
    const plans =
      audience === 'brand'
        ? [{ isBasic: true, plan_name: 'Basic', entitlements: brandFoc?.entitlements }, ...brandPremium]
        : influencerCards;
    const cards = plans.map((p) => toCard(p, audience, influencerForeign));
    const best = cards.filter((c) => c.paid && c.discount > 0).sort((a, b) => b.discount - a.discount)[0]?.key;
    return { cards, best, showCompare: !(audience === 'influencer' && influencerForeign) };
  };
  return { forAudience, foreign: influencerForeign };
};

export const AudienceSwitch = ({ audience, setAudience, id = 'pv2-switch' }) => (
  <motion.div className="hv2-switch pv2-switch" role="radiogroup" aria-label="Show plans for" variants={fadeUp}>
    {AUDIENCES.map((a) => {
      const on = a.key === audience;
      return (
        <button key={a.key} type="button" role="radio" aria-checked={on} className={on ? 'is-active' : undefined} onClick={() => setAudience(a.key)}>
          {on && <motion.span layoutId={id} className="hv2-switch__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
          <span className="hv2-switch__label">
            <i className={`bi ${a.icon}`} aria-hidden="true" /> {a.label}
          </span>
        </button>
      );
    })}
  </motion.div>
);

/** Centred hero; children go under the text (e.g. the audience switch). */
export const Hero = ({ children, text = hero.text }) => (
  <section className="pv2-hero">
    <motion.div className="container" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
      <motion.span className="hv2-eyebrow hv2-eyebrow--pill" variants={fadeUp}>
        {hero.eyebrow}
      </motion.span>
      <SplitTitle as="h1" size="xl" onMount lines={hero.title} />
      <motion.p className="pv2-hero__text" variants={fadeUp}>
        {text}
      </motion.p>
      {children}
    </motion.div>
  </section>
);

export const Note = ({ audience }) => (
  <p className="fq2-note pv2-note">
    <strong>Please note:</strong> {notes[audience]}
  </p>
);

const QUESTIONS = [
  ...faq,
  {
    id: 'refunds',
    q: 'Can I cancel or get a refund?',
    blocks: [
      {
        text: (
          <>
            See our <Link to="/refund_cancellation_policy">Refund &amp; Cancellation Policy</Link> for how cancellations and refunds work.
          </>
        ),
      },
    ],
  },
];

export const PricingFaq = () => {
  const [open, setOpen] = useState(null);
  return (
    <section className="container pv2-faq" aria-labelledby="pv2-faq-title">
      <motion.div className="pv2-faq__side" variants={stagger(0.1)} {...inView}>
        <SplitTitle id="pv2-faq-title" size="md" lines={[['Pricing'], ['questions', 'bold']]} />
        <motion.p variants={fadeUp}>Something else on your mind? The full FAQ covers the rest.</motion.p>
        <motion.div className="pv2-faq__links" variants={fadeUp}>
          <PillLink to="/faqs" variant="outline">
            All FAQs
          </PillLink>
          <PillLink to="/our_business_models/1" variant="outline">
            Other business models
          </PillLink>
        </motion.div>
      </motion.div>
      <ul className="hv2-faq__list fq2-list">
        {QUESTIONS.map((f) => (
          <Item key={f.id} f={f} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} />
        ))}
      </ul>
    </section>
  );
};

export { FinalCta };
