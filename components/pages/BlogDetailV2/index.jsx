'use client';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { motion, MotionConfig, useScroll, useSpring } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/router';
import { SplitTitle, PillLink } from '../HomeV2/Title';
import { DEMO_URL } from '../HomeV2/content';
import { EASE, fadeUp, stagger, inView, MOTION_OK, useIsomorphicLayoutEffect } from '../HomeV2/motion';
import { shapePost, related } from '../BlogsV2/content';
import { Card } from '../BlogsV2';

gsap.registerPlugin(ScrollTrigger);

const SITE = 'https://www.clanconnect.ai';
const PARALLAX_OK = `${MOTION_OK} and (min-width: 768px)`;

/** Thin bar along the top of the window that fills as the article is read. */
const Progress = ({ target }) => {
  const { scrollYProgress } = useScroll({ target, offset: ['start 120px', 'end end'] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return <motion.div className="bd2-progress" style={{ scaleX }} aria-hidden="true" />;
};

/**
 * Hero: back link and meta, the title revealed word by word, then the cover, which
 * wipes open on load and drifts slower than the page as you scroll (GSAP).
 */
const Hero = ({ p }) => {
  const cover = useRef(null);
  const words = p.title.split(' ');

  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(PARALLAX_OK, () => {
      gsap.fromTo(
        cover.current.querySelector('img'),
        { yPercent: -4, scale: 1.08 },
        { yPercent: 4, scale: 1.08, ease: 'none', scrollTrigger: { trigger: cover.current, start: 'top bottom', end: 'bottom top', scrub: true } }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <header className="bd2-hero">
      <div className="container bd2-hero__inner">
        <motion.div className="bd2-hero__top" initial="hidden" animate="show" variants={stagger(0.08)}>
          <motion.div variants={fadeUp}>
            <Link to="/blogs" className="csd-back">
              <i className="bi bi-arrow-left" aria-hidden="true" /> All articles
            </Link>
          </motion.div>
          <motion.p className="bd2-hero__meta" variants={fadeUp}>
            <span className="bd2-avatar" aria-hidden="true">
              CC
            </span>
            <span>{p.author}</span>
            <span aria-hidden="true">·</span>
            <span>{p.minutes} min read</span>
          </motion.p>
        </motion.div>

        <motion.h1 className="bd2-hero__title" initial="hidden" animate="show" variants={stagger(0.04, 0.15)} aria-label={p.title}>
          {words.map((w, i) => (
            <Fragment key={i}>
              <span className="bd2-hero__word" aria-hidden="true">
                <motion.span variants={{ hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 0.8, ease: EASE } } }}>
                  {w}
                </motion.span>
              </span>{' '}
            </Fragment>
          ))}
        </motion.h1>
      </div>

      <div className="container">
        <motion.div
          ref={cover}
          className="bd2-cover"
          initial={{ clipPath: 'inset(18% 10% 18% 10% round 36px)', opacity: 0 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0% round 36px)', opacity: 1 }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.45 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={p.title} />
        </motion.div>
      </div>
    </header>
  );
};

/** Which heading the reader is in: the last one that has passed ~30% down the window. */
const useActiveHeading = (ids) => {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!ids.length) return undefined;
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let current = ids[0];
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ids]);
  return active;
};

const Share = ({ p }) => {
  const url = `${SITE}${p.href}`;
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const links = [
    { label: 'LinkedIn', icon: 'bi-linkedin', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { label: 'X', icon: 'bi-twitter-x', href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(p.title)}` },
    { label: 'WhatsApp', icon: 'bi-whatsapp', href: `https://wa.me/?text=${enc(`${p.title} ${url}`)}` },
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };
  return (
    <div className="bd2-share">
      <span className="bd2-side__label">Share</span>
      <div className="bd2-share__row">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${l.label}`}>
            <i className={`bi ${l.icon}`} aria-hidden="true" />
          </a>
        ))}
        <button type="button" onClick={copy} aria-label="Copy link" className={copied ? 'is-done' : undefined}>
          <motion.i
            key={copied ? 'done' : 'link'}
            className={`bi ${copied ? 'bi-check-lg' : 'bi-link-45deg'}`}
            initial={{ scale: 0.4, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: EASE }}
            aria-hidden="true"
          />
        </button>
      </div>
      <span className="bd2-share__note" aria-live="polite">
        {copied ? 'Link copied' : ''}
      </span>
    </div>
  );
};

/**
 * Article: sticky side rail (contents with a sliding marker, share buttons) beside the
 * post body. Sections fade up as they scroll in.
 */
const Article = ({ p }) => {
  const ids = useMemo(() => p.headings.map((h) => h.id), [p.headings]);
  const active = useActiveHeading(ids);
  const body = useRef(null);

  // Section reveal: each paragraph/heading/list rises in once as it enters (GSAP batch).
  useIsomorphicLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      MOTION_OK,
      () => {
        const blocks = body.current.querySelectorAll('.bd2-prose > div > *, .bd2-prose > *:not(div)');
        gsap.set(blocks, { opacity: 0, y: 26 });
        ScrollTrigger.batch(blocks, {
          start: 'top 92%',
          once: true,
          onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, overwrite: true }),
        });
      },
      body
    );
    return () => mm.revert();
  }, [p.id]);

  const jump = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="container bd2-layout">
      <aside className="bd2-side">
        {p.headings.length > 1 && (
          <nav className="bd2-toc" aria-label="In this article">
            <span className="bd2-side__label">In this article</span>
            <ol>
              {p.headings.map((h) => (
                <li key={h.id} className={[h.level === 3 && 'is-sub', active === h.id && 'is-active'].filter(Boolean).join(' ') || undefined}>
                  {active === h.id && (
                    <motion.span layoutId="bd2-toc-marker" className="bd2-toc__marker" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />
                  )}
                  <a href={`#${h.id}`} onClick={(e) => jump(e, h.id)} aria-current={active === h.id ? 'location' : undefined}>
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <Share p={p} />
      </aside>

      <article ref={body} className="bd2-body">
        {/* Post HTML is our own content from data/data.jsx. */}
        <div className="bd2-prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        <motion.div className="bd2-end" {...inView} variants={fadeUp}>
          <p>Thanks for reading. Want results like these for your brand?</p>
          <div className="bd2-end__ctas">
            <PillLink to={DEMO_URL}>Request a demo</PillLink>
            <PillLink to="/blogs" variant="outline">
              More articles
            </PillLink>
          </div>
        </motion.div>
      </article>
    </div>
  );
};

const KeepReading = ({ p }) => {
  const next = related(p.id);
  return (
    <section className="bd2-more" aria-labelledby="bd2-more-title">
      <div className="container">
        <motion.div className="bv2-list__head" variants={stagger(0.1)} {...inView}>
          <SplitTitle id="bd2-more-title" lines={[['Keep'], ['reading', 'bold']]} />
          <motion.div variants={fadeUp}>
            <PillLink to="/blogs" variant="outline">
              All articles
            </PillLink>
          </motion.div>
        </motion.div>
        <ul className="bv2-grid bd2-more__grid">
          {next.map((q, i) => (
            <Card key={q.id} p={q} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
};

/**
 * Blog post page, in the home page's design system (.hv2). Uses the listing's card
 * (.bv2-*) for "Keep reading"; page styles are .bd2-* in pages/_blog-detail-v2.scss.
 */
const BlogDetailV2 = ({ blogData, className = '' }) => {
  const p = useMemo(() => shapePost(blogData), [blogData]);
  const main = useRef(null);
  return (
    <MotionConfig reducedMotion="user">
      <main ref={main} className={`hv2 bv2 bd2 ${className}`}>
        <Progress target={main} />
        <Hero p={p} />
        <Article p={p} />
        <KeepReading p={p} />
      </main>
    </MotionConfig>
  );
};

export default BlogDetailV2;
