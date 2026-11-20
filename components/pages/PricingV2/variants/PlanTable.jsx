'use client';
import { Fragment } from 'react';
import { motion } from 'framer-motion';
import { Link } from '@/lib/router';
import { fadeUp, inView } from '../../HomeV2/motion';
import { compare, LOGIN_URL } from '../content';
import { AudienceSwitch, FinalCta, Hero, Mark, Note, PricingFaq, useAudienceParam, usePlanCards } from '../parts';

/**
 * C, Plan table: one column per plan (price and button on top), every feature as a row.
 * Marketplace rows come from the Basic vs Premium comparison (Basic plans take the Basic
 * value, the trial and paid plans the Premium one); the last row is each plan's own Zap
 * limits. The best-value column is tinted. Wide tables scroll sideways on phones, with
 * the feature names pinned.
 */
const PlanTable = () => {
  const [audience, setAudience] = useAudienceParam();
  const { cards, best, showCompare } = usePlanCards().forAudience(audience);
  const groups = showCompare ? compare[audience].groups : [];
  const colClass = (c) => (c.key === best ? 'is-best' : undefined);

  return (
    <>
      <Hero>
        <AudienceSwitch audience={audience} setAudience={setAudience} />
      </Hero>

      <section className="container pv2-plans" aria-label="Plans">
        <motion.div key={audience} className="pv2-table pv2-ptable" variants={fadeUp} initial="hidden" animate="show">
          <table>
            <thead>
              <tr>
                <th scope="col" className="pv2-ptable__corner">
                  <span>Compare every plan</span>
                </th>
                {cards.map((c) => (
                  <th key={c.key} scope="col" className={colClass(c)}>
                    <div className="pv2-ptable__plan">
                      <span className="pv2-ptable__name">
                        {c.name}
                        {c.key === best ? <em>Best value</em> : c.discount > 0 && <em className="is-save">Save {c.discount}%</em>}
                      </span>
                      <span className="pv2-ptable__price">
                        {c.price.strike && <s>{c.price.strike}</s>}
                        <strong>{c.price.main}</strong>
                        {c.price.suffix && <small>{c.price.suffix}</small>}
                      </span>
                      {c.price.perMonth && <span className="pv2-ptable__per">{c.price.perMonth}</span>}
                      <span className="pv2-ptable__note">{c.price.note}</span>
                      <Link className={`hv2-pill hv2-pill--${c.key === best ? 'dark' : 'outline'} pv2-ptable__cta`} to={LOGIN_URL}>
                        {c.cta}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <Fragment key={g.title}>
                  <tr className="pv2-table__group">
                    <th scope="colgroup" colSpan={cards.length + 1}>
                      {g.title}
                    </th>
                  </tr>
                  {g.rows.map((r) => (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      {cards.map((c) => (
                        <td key={c.key} className={colClass(c)}>
                          <Mark value={c.basic ? r.values[0] : r.values[1]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
              <tr className="pv2-table__group">
                <th scope="colgroup" colSpan={cards.length + 1}>
                  Zap creator toolkit
                </th>
              </tr>
              <tr className="pv2-ptable__zap">
                <th scope="row">What&apos;s included</th>
                {cards.map((c) => (
                  <td key={c.key} className={colClass(c)}>
                    {c.zap.items.length ? (
                      <ul>
                        {c.zap.items.map((z) => (
                          <li key={z}>{z}</li>
                        ))}
                      </ul>
                    ) : (
                      <Mark value={false} />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </motion.div>
        <motion.div variants={fadeUp} {...inView}>
          <Note audience={audience} />
        </motion.div>
      </section>

      <PricingFaq />
      <FinalCta audience={audience === 'brand' ? 'brands' : 'creators'} />
    </>
  );
};

export default PlanTable;
