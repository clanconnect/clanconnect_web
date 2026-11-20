'use client';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, MotionConfig, useInView, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/router';
import { PillLink } from '../HomeV2/Title';
import { DEMO_URL } from '../HomeV2/content';
import { EASE, fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { shapeCaseStudy, neighbours } from './content';

gsap.registerPlugin(ScrollTrigger);

const SITE = 'https://www.clanconnect.ai';
const PARALLAX_OK = `${MOTION_OK} and (min-width: 768px)`;

/** Image that moves on to the next photo if a file is missing (a few listed photos aren't in the repo). */
const Photo = ({ photos, i = 0, className, alt = '' }) => {
  const [n, setN] = useState(i);
  if (!photos.length || n >= photos.length) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={photos[n]} alt={alt} loading="lazy" draggable="false" onError={() => setN(n + 1)} />;
};

/** Count-up that keeps decimals ("4.9 M+", "30.45%", "₹0.05"). */
const Stat = ({ s }) => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen || s.value === undefined) return undefined;
    if (reduce) {
      setN(s.value);
      return undefined;
    }
    const c = animate(0, s.value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: setN });
    return () => c.stop();
  }, [seen, reduce, s.value]);

  const full = s.text ?? `${s.prefix}${s.value.toFixed(s.decimals)}${s.suffix}`;
  return (
    <span ref={ref} className="csd-stat__value" aria-label={full}>
      {s.text ?? `${s.prefix}${n.toFixed(s.decimals)}${s.suffix}`}
    </span>
  );
};

// ---------------------------------------------------------------------------

/**
 * Hero: back link, logo, headline revealed word by word (Framer Motion), and a fan of
 * campaign photos that deals out on load and drifts apart on scroll (GSAP parallax).
 */
const Hero = ({ c }) => {
  const fan = c.photos.slice(0, 5);
  const fanRef = useRef(null);
  const words = c.headline.split(' ');

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      PARALLAX_OK,
      () => {
        gsap.utils.toArray('.csd-fan__card').forEach((card) => {
          const depth = Number(card.dataset.depth);
          gsap.to(card, {
            y: -60 - depth * 50,
            ease: 'none',
            scrollTrigger: { trigger: fanRef.current, start: 'top 70%', end: 'bottom top', scrub: true },
          });
        });
      },
      fanRef
    );
    return () => mm.revert();
  }, []);

  return (
    <section className="csd-hero">
      <div className="container">
        <motion.div className="csd-hero__top" initial="hidden" animate="show" variants={stagger(0.08)}>
          <motion.div variants={fadeUp}>
            <Link to="/case_studies" className="csd-back">
              <i className="bi bi-arrow-left" aria-hidden="true" /> All case studies
            </Link>
          </motion.div>
          <motion.div className="csd-hero__meta" variants={fadeUp}>
            {c.logo && (
              <span className="csd-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.logo.src} srcSet={c.logo.srcSet ? `${c.logo.src} 1x, ${c.logo.srcSet}` : undefined} alt={c.brand} />
              </span>
            )}
            {c.category && <span className="csd-tag">{c.category}</span>}
            {c.hashtag && <span className="csd-tag csd-tag--soft">{c.hashtag}</span>}
          </motion.div>
        </motion.div>

        <motion.h1 className="csd-hero__title" initial="hidden" animate="show" variants={stagger(0.045, 0.15)} aria-label={c.headline}>
          {words.map((w, i) => (
            <Fragment key={i}>
              <span className="csd-hero__word" aria-hidden="true">
                <motion.span variants={{ hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 0.8, ease: EASE } } }}>
                  {w}
                </motion.span>
              </span>{' '}
            </Fragment>
          ))}
        </motion.h1>
      </div>

      {fan.length > 0 && (
        <div ref={fanRef} className={`csd-fan csd-fan--${fan.length}`} aria-hidden="true">
          {fan.map((src, i) => {
            const side = i - (fan.length - 1) / 2;
            // Outer: placed with `left` (GSAP owns its transform for the parallax).
            // Inner: Framer Motion deals it in and tilts it.
            return (
              <div
                key={src}
                className="csd-fan__card"
                data-depth={Math.abs(side)}
                style={{ '--x': `${side * 17}%`, zIndex: 10 - Math.abs(Math.round(side)) }}
              >
                <motion.div
                  className="csd-fan__inner"
                  initial={{ y: 160, rotate: 0, opacity: 0 }}
                  animate={{ y: Math.abs(side) * 26, rotate: side * 6, opacity: 1 }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.35 + Math.abs(side) * 0.1 }}
                >
                  <Photo photos={c.photos} i={i} />
                </motion.div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

/** Results band: one tile per figure, counting up when it scrolls in. */
const Results = ({ c }) =>
  c.stats.length > 0 && (
    <section className="container csd-results-wrap" aria-label="Campaign results">
      <motion.ul className="csd-results" style={{ '--cols': Math.min(c.stats.length, 4) }} variants={stagger(0.1)} {...inView}>
        {c.stats.map((s) => (
          <motion.li key={s.key} className="csd-stat" variants={fadeUp}>
            <i className={`bi ${s.icon} csd-stat__icon`} aria-hidden="true" />
            <Stat s={s} />
            <span className="csd-stat__label">{s.label}</span>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );

/**
 * The story (Objective → Strategy → Deliverables → Impact) as a timeline. GSAP: the line
 * fills as you read and each marker lights up when its chapter reaches the middle.
 */
const Story = ({ c }) => {
  const root = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        gsap.fromTo(
          '.csd-story__fill',
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.csd-story__list', start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } }
        );
        gsap.utils.toArray('.csd-chapter').forEach((ch) => {
          ScrollTrigger.create({ trigger: ch, start: 'top 62%', onEnter: () => ch.classList.add('is-lit'), onLeaveBack: () => ch.classList.remove('is-lit') });
        });
      },
      root
    );
    // Reduced motion: everything lit, line full.
    mm.add('(prefers-reduced-motion: reduce)', () => {
      root.current.querySelectorAll('.csd-chapter').forEach((ch) => ch.classList.add('is-lit'));
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="csd-story container" aria-labelledby="csd-story-title">
      <motion.div className="csd-story__head" variants={stagger(0.1)} {...inView}>
        <motion.span className="hv2-eyebrow" variants={fadeUp}>
          The campaign
        </motion.span>
        <motion.h2 id="csd-story-title" variants={fadeUp}>
          How {c.brand} did it
        </motion.h2>
      </motion.div>

      <ol className="csd-story__list">
        <span className="csd-story__line" aria-hidden="true">
          <span className="csd-story__fill" />
        </span>
        {c.story.map((s, i) => (
          <motion.li
            key={s.key}
            className={`csd-chapter${s.title === 'Impact' ? ' csd-chapter--impact' : ''}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <span className="csd-chapter__marker" aria-hidden="true">
              <i className={`bi ${s.icon}`} />
            </span>
            <div className="csd-chapter__body">
              <span className="csd-chapter__num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              {/* Our own case-study copy; may contain <strong> and <br/>. */}
              {/* eslint-disable-next-line react/no-danger */}
              <p dangerouslySetInnerHTML={{ __html: s.html }} />
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};

/** The creators' posts: a drag/scroll strip with snap; each opens the post on Instagram/YouTube. */
const Posts = ({ c }) => {
  const strip = useRef(null);
  const scrollBy = (dir) => {
    const el = strip.current;
    if (!el) return;
    const card = el.querySelector('.csd-post');
    el.scrollBy({ left: dir * ((card?.offsetWidth || 280) + 18) * 2, behavior: 'smooth' });
  };

  if (!c.posts.length) return null;
  return (
    <section className="csd-posts" aria-labelledby="csd-posts-title">
      <div className="container csd-posts__head">
        <motion.div variants={stagger(0.1)} {...inView}>
          <motion.span className="hv2-eyebrow" variants={fadeUp}>
            The content
          </motion.span>
          <motion.h2 id="csd-posts-title" variants={fadeUp}>
            {c.posts.length} {c.posts.length === 1 ? 'post' : 'posts'} from the campaign
          </motion.h2>
        </motion.div>
        <div className="csd-posts__nav">
          <button type="button" className="hv2-round" onClick={() => scrollBy(-1)} aria-label="Previous posts">
            <i className="bi bi-arrow-left" />
          </button>
          <button type="button" className="hv2-round hv2-round--solid" onClick={() => scrollBy(1)} aria-label="Next posts">
            <i className="bi bi-arrow-right" />
          </button>
        </div>
      </div>

      <motion.ul ref={strip} className="csd-posts__strip" variants={stagger(0.06)} {...inView} viewport={{ once: true, amount: 'some' }}>
        {c.posts.map((p) => (
          <motion.li key={p.key} className={`csd-post csd-post--${p.platform}`} variants={fadeUp}>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open post${p.creator ? ` by ${p.creator}` : ''} on ${p.platform === 'youtube' ? 'YouTube' : 'Instagram'}`}
            >
              <Photo photos={[p.img]} />
              <span className={`csd-post__platform csd-post__platform--${p.platform}`} aria-hidden="true">
                <i className={`bi ${p.platform === 'youtube' ? 'bi-youtube' : 'bi-instagram'}`} />
              </span>
              <span className="csd-post__play" aria-hidden="true">
                <i className="bi bi-play-fill" />
              </span>
              {p.creator && <span className="csd-post__creator">{p.creator}</span>}
            </a>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
};

/** Share links (plain share URLs, no third-party widget) and copy-link. */
const Share = ({ c }) => {
  const url = `${SITE}/case_studies/case_study_detail/${c.id}`;
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent(url);
  const links = [
    { key: 'linkedin', icon: 'bi-linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc}` },
    { key: 'x', icon: 'bi-twitter-x', label: 'X', href: `https://twitter.com/intent/tweet?url=${enc}` },
    { key: 'facebook', icon: 'bi-facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc}` },
    { key: 'whatsapp', icon: 'bi-whatsapp', label: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${enc}` },
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="csd-share">
      <span>Share this case study</span>
      <div className="csd-share__links">
        {links.map((l) => (
          <a key={l.key} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${l.label}`}>
            <i className={`bi ${l.icon}`} aria-hidden="true" />
          </a>
        ))}
        <button type="button" onClick={copy} aria-label="Copy link">
          <i className={`bi ${copied ? 'bi-check2' : 'bi-link-45deg'}`} aria-hidden="true" />
        </button>
        <span className="csd-share__toast" role="status">
          {copied ? 'Link copied' : ''}
        </span>
      </div>
    </div>
  );
};

/** Previous / next: big image cards; the photo zooms and the arrow slides on hover. */
const PrevNext = ({ id }) => {
  const { prev, next } = useMemo(() => neighbours(id), [id]);
  const Item = ({ item, dir }) => (
    <Link to={`/case_studies/case_study_detail/${item.id}`} className={`csd-pn csd-pn--${dir}`}>
      <div className="csd-pn__media">
        <Photo photos={item.photos} />
      </div>
      <div className="csd-pn__body">
        <span className="csd-pn__dir">
          {dir === 'prev' ? <i className="bi bi-arrow-left" aria-hidden="true" /> : null}
          {dir === 'prev' ? 'Previous case study' : 'Next case study'}
          {dir === 'next' ? <i className="bi bi-arrow-right" aria-hidden="true" /> : null}
        </span>
        <strong>{item.brand}</strong>
        <span className="csd-pn__headline">{item.headline !== item.brand ? item.headline : item.category}</span>
      </div>
    </Link>
  );
  return (
    <motion.nav className="container csd-pn-wrap" aria-label="More case studies" variants={stagger(0.1)} {...inView}>
      <motion.div variants={fadeUp}>
        <Item item={prev} dir="prev" />
      </motion.div>
      <motion.div variants={fadeUp}>
        <Item item={next} dir="next" />
      </motion.div>
    </motion.nav>
  );
};

/**
 * Case study detail page, in the home page's design system (.hv2 styles and helpers).
 * Page-specific styles are .csd-* in pages/_case-study-detail-v2.scss.
 */
const CaseStudyDetailV2 = ({ detailData, className = '' }) => {
  const c = useMemo(() => shapeCaseStudy(detailData), [detailData]);
  return (
    <MotionConfig reducedMotion="user">
      {/* key: moving to another case study remounts the page so every animation replays. */}
      <main key={c.id} className={`hv2 csd ${className}`}>
        <Hero c={c} />
        <Results c={c} />
        <Story c={c} />
        <Posts c={c} />
        <div className="container csd-foot">
          <Share c={c} />
          <PillLink to={DEMO_URL} target="_blank">
            Plan a campaign like this
          </PillLink>
        </div>
        <PrevNext id={c.id} />
      </main>
    </MotionConfig>
  );
};

export default CaseStudyDetailV2;
