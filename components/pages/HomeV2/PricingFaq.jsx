'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { pricingTeaser, faqs, faqIntro } from './content';
import { EASE, fadeUp, stagger, inView } from './motion';
import { SplitTitle, PillLink } from './Title';

/** Pricing teaser: what each free plan includes, with a link to /pricing. No prices on purpose. */
// `only` shows one audience's plan, next to the heading instead of under it.
export const PricingTeaser = ({ only }) => {
  const plans = only ? pricingTeaser.plans.filter((p) => p.key === only) : pricingTeaser.plans;
  return (
  <section className={`hv2-price container${only ? ' hv2-price--single' : ''}`} aria-labelledby="hv2-price-title">
    <motion.div className="hv2-price__head" variants={stagger(0.1)} {...inView}>
      <SplitTitle id="hv2-price-title" size="md" lines={pricingTeaser.title} />
      <motion.p variants={fadeUp}>{only ? pricingTeaser.singleText : pricingTeaser.text}</motion.p>
    </motion.div>

    <motion.div className="hv2-price__grid" variants={stagger(0.15)} {...inView}>
      {plans.map((plan) => (
        <motion.article
          key={plan.key}
          className={`hv2-price__card hv2-price__card--${plan.key}`}
          variants={fadeUp}
          whileHover={{ y: -6 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <span className="hv2-price__audience">{plan.audience}</span>
          <h3>{plan.headline}</h3>
          <ul>
            {plan.points.map((p) => (
              <li key={p}>
                <i className="bi bi-check2-circle" aria-hidden="true" /> {p}
              </li>
            ))}
          </ul>
          <PillLink to={plan.cta.to} variant={plan.key === 'brands' ? 'white' : 'dark'}>
            {plan.cta.label}
          </PillLink>
        </motion.article>
      ))}
    </motion.div>
  </section>
  );
};

/** FAQ accordion. Framer Motion animates the height and the +/× icon. */
// `tags` limits the list to those audiences' questions ("About" ones always show).
export const Faq = ({ tags }) => {
  const [open, setOpen] = useState(0);
  const list = tags ? faqs.filter((f) => f.tag === 'About' || tags.includes(f.tag)) : faqs;

  return (
    <section className="hv2-faq container" aria-labelledby="hv2-faq-title">
      <motion.div className="hv2-faq__side" variants={stagger(0.1)} {...inView}>
        <SplitTitle id="hv2-faq-title" size="md" lines={faqIntro.title} />
        <motion.p variants={fadeUp}>{faqIntro.text}</motion.p>
        <motion.div variants={fadeUp}>
          <PillLink to={faqIntro.link.to}>{faqIntro.link.label}</PillLink>
        </motion.div>
      </motion.div>

      <motion.ul className="hv2-faq__list" variants={stagger(0.08)} {...inView}>
        {list.map((f, i) => {
          const isOpen = i === open;
          return (
            <motion.li key={f.id} className={`hv2-faq__item${isOpen ? ' is-open' : ''}`} variants={fadeUp}>
              <h3>
                <button
                  type="button"
                  id={`hv2-faq-q-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`hv2-faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  {f.tag && <span className="hv2-faq__tag">{f.tag}</span>}
                  <span className="hv2-faq__q">{f.q}</span>
                  <motion.span
                    className="hv2-faq__icon"
                    aria-hidden="true"
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <i className="bi bi-plus-lg" />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`hv2-faq-a-${i}`}
                    role="region"
                    aria-labelledby={`hv2-faq-q-${i}`}
                    className="hv2-faq__a"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1, transition: { duration: 0.4, ease: EASE } }}
                    exit={{ height: 0, opacity: 0, transition: { duration: 0.25, ease: EASE } }}
                  >
                    {[].concat(f.a).map((para) => (
                      <p key={para.slice(0, 24)}>{para}</p>
                    ))}
                    {f.list && (
                      <ul>
                        {f.list.map((li) => (
                          <li key={li}>{li}</li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </motion.ul>
    </section>
  );
};
