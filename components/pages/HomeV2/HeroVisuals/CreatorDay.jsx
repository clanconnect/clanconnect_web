'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from '../motion';
import { HUB_ITEMS } from '../heroHub';
import { useStep } from './live';

const STEP_MS = 1500;
const HOLD = 3; // extra steps with the full day shown before it starts again

// A creator's day on ClanConnect. Times are just a clock for the story.
const DAY = [
  { time: '9:00 AM', icon: 'bi-envelope-heart-fill', c: '#8b5cf6', text: (b) => `${b} invited you to a campaign`, brand: true },
  { time: '11:30 AM', icon: 'bi-camera-reels-fill', c: '#ff4f6d', text: () => 'Your reel is live' },
  { time: '1:15 PM', icon: 'bi-lightning-charge-fill', c: '#1592e0', text: () => 'Zap replied to every “LINK” comment' },
  { time: '4:40 PM', icon: 'bi-link-45deg', c: '#e8318a', text: () => 'Sale via your affiliate link' },
  { time: '7:20 PM', icon: 'bi-bag-heart-fill', c: '#f5a623', text: () => 'New order on your storefront' },
  { time: '9:00 PM', icon: 'bi-wallet-fill', c: '#22b573', text: () => 'Campaign payment credited' },
];
// Sky from morning to night, one per step.
const SKY = ['#fff4dc', '#e4f3ff', '#d6ecfc', '#ffe6d6', '#f3dcf3', '#dcd9f5'];

/**
 * Y, A creator's day: a timeline that fills from morning to night (brand invite, reel live,
 * Zap replies, affiliate sale, store order, payment) while the sky behind it shifts and a
 * sun crosses into a moon. Then the next day begins with another brand.
 */
const CreatorDay = () => {
  const len = DAY.length + HOLD;
  const [ref, i] = useStep(len * HUB_ITEMS.length, STEP_MS, 300);
  const n = i < 0 ? -1 : Math.min(i % len, DAY.length - 1); // last item shown
  const day = Math.floor(Math.max(0, i) / len);
  const brand = HUB_ITEMS[day % HUB_ITEMS.length];
  const t = Math.max(0, n) / (DAY.length - 1); // 0 morning .. 1 night

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-day" aria-hidden="true">
      <div className="hv2-day__sky" style={{ background: `radial-gradient(circle at 50% 40%, #fff 0%, ${SKY[Math.max(0, n)]} 70%)` }} />
      <div className="hv2-day__arc">
        <span className="hv2-day__orb" style={{ '--t': t }}>
          <i className={`bi ${t > 0.7 ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`} />
        </span>
      </div>

      <div className="hv2-day__card">
        <div className="hv2-day__head">
          <strong>Your day on ClanConnect</strong>
          <span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...optimizedImg(brand.logo, 70, { srcSet: brand.logoSrcSet })} alt="" />
          </span>
        </div>
        <div className="hv2-day__list" style={{ '--fill': (n + 1) / DAY.length }}>
          <AnimatePresence>
            {DAY.slice(0, n + 1).map((d, k) => (
              <motion.div
                key={`${day}-${k}`}
                className="hv2-day__item"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.25, delay: (DAY.length - k) * 0.04 } }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <i className={`bi ${d.icon}`} style={{ background: d.c }} />
                <span>
                  <small>{d.time}</small>
                  {d.text(brand.brand)}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default CreatorDay;
