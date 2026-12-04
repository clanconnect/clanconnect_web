'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from '../motion';
import { HUB_ITEMS } from '../heroHub';
import { zap } from '../content';
import { CREATORS, useStep } from './live';
import { Face } from './creatorBits';

const STEP_MS = 2200;
// Followers commenting the keyword (real faces from the testimonials).
const COMMENTS = [
  { face: CREATORS[2], text: 'LINK' },
  { face: CREATORS[3], text: 'LINK please!' },
  { face: CREATORS[4], text: 'LINK' },
];
const EARN = [
  { icon: 'bi-cursor-fill', text: 'New click on your link', color: '#1592e0' },
  { icon: 'bi-bag-check-fill', text: 'Sale via your link', color: '#22b573' },
  { icon: 'bi-cash-coin', text: 'Commission earned', color: '#f5a623' },
];

/**
 * U, Zap flow: DM automation and affiliate earnings as one story. Followers comment the
 * keyword on the creator's post, a pulse runs to the Zap bolt, and an automatic DM with
 * the creator's link lands in the inbox; each reply brings a click, a sale, a commission.
 */
const ZapFlow = () => {
  const [ref, i] = useStep(COMMENTS.length * HUB_ITEMS.length, STEP_MS, 400);
  const n = i < 0 ? -1 : i % COMMENTS.length; // how far into this round
  const round = i < 0 ? 0 : Math.floor(i / COMMENTS.length);
  const post = HUB_ITEMS[round % HUB_ITEMS.length];
  const earn = n < 0 ? null : EARN[n];

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-zf" aria-hidden="true">
      <div className="hv2-zf__glow" />

      <svg className="hv2-zf__links" viewBox="0 0 100 100">
        <path id="hv2-zf-a" d="M 46 34 C 54 34, 56 26, 66 26" />
        <path id="hv2-zf-b" d="M 72 32 C 78 40, 80 44, 78 52" />
        {n >= 0 && (
          <g key={i}>
            <circle r="1.3" className="hv2-zf__dot">
              <animateMotion dur="0.6s" fill="freeze" path="M 46 34 C 54 34, 56 26, 66 26" />
            </circle>
            <circle r="1.3" className="hv2-zf__dot hv2-zf__dot--b" opacity="0">
              <set attributeName="opacity" to="1" begin="0.6s" />
              <animateMotion dur="0.5s" begin="0.6s" fill="freeze" path="M 72 32 C 78 40, 80 44, 78 52" />
            </circle>
          </g>
        )}
      </svg>

      {/* The creator's post */}
      <div className="hv2-zf__post">
        <div className="hv2-zf__post-head">
          <Face src={CREATORS[0]} px={40} />
          <strong>your.handle</strong>
          <i className="bi bi-three-dots" />
        </div>
        <div className="hv2-zf__post-img">
          <AnimatePresence initial={false}>
            <motion.div key={post.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...optimizedImg(post.image, 260)} alt="" />
            </motion.div>
          </AnimatePresence>
          <span className="hv2-zf__cta">Comment &ldquo;LINK&rdquo; to get it</span>
        </div>
        <div className="hv2-zf__post-actions">
          <i className="bi bi-heart-fill" />
          <i className="bi bi-chat" />
          <i className="bi bi-send" />
        </div>
        <div key={round} className="hv2-zf__comments">
          {COMMENTS.slice(0, n + 1).map((c, k) => (
            <motion.div
              key={k}
              className="hv2-zf__comment"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <Face src={c.face} px={32} />
              <b>{c.text}</b>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Zap in the middle */}
      <div className="hv2-zf__bolt">
        {n >= 0 && <span key={i} className="hv2-zf__flash" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={zap.bolt} alt="" />
        <small>Zap</small>
      </div>

      {/* The inbox */}
      <div className="hv2-zf__inbox">
        <div className="hv2-zf__inbox-head">
          <i className="bi bi-instagram" /> Messages
          <span>Auto-replies on</span>
        </div>
        <div key={round}>
          {COMMENTS.slice(0, n + 1)
            .map((c, k) => (
              <motion.div
                key={k}
                className="hv2-zf__dm"
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                transition={{ duration: 0.4, ease: EASE, delay: 1.05 }}
              >
                <Face src={c.face} px={32} />
                <span>
                  <b>Here&apos;s your link</b>
                  <small>
                    <i className="bi bi-link-45deg" /> Shop my picks
                  </small>
                </span>
                <i className="bi bi-lightning-charge-fill" />
              </motion.div>
            ))
            .reverse()}
        </div>
      </div>

      {/* What each reply earns */}
      <div className="hv2-zf__earn">
        <AnimatePresence mode="wait">
          {earn && (
            <motion.div
              key={i}
              className="hv2-toast"
              initial={{ opacity: 0, y: 14, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE, delay: 1.4 }}
            >
              <i className={`bi ${earn.icon}`} style={{ background: earn.color }} />
              {earn.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ZapFlow;
