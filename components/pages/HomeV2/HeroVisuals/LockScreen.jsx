'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { EASE } from '../motion';
import { HUB_ITEMS } from '../heroHub';
import { heroOrbit, zap } from '../content';
import { PLATFORM_ICON, useStep } from './live';

const STEP_MS = 1900;
const SHOWN = 4;

// What lands on a creator's phone. `brand` is filled from the real campaigns.
const NOTIFS = [
  { app: 'cc', title: (b) => `${b} invited you`, body: 'A new campaign brief is ready' },
  { app: 'zap', title: () => 'Auto-reply sent', body: 'Replied to a “LINK” comment with your link' },
  { app: 'zap', title: () => 'Sale via your link', body: 'Commission added to your earnings' },
  { app: 'store', title: () => 'New order', body: 'Someone shopped from your storefront' },
  { app: 'cc', title: (b) => 'Content approved', body: (b) => `${b} approved your reel` },
  { app: 'cc', title: () => 'Payment credited', body: 'Your campaign payment is in' },
];
const APP = {
  cc: { name: 'ClanConnect', img: heroOrbit.logo },
  zap: { name: 'Zap', img: zap.bolt, dark: true },
  store: { name: 'Zap Storefront', icon: 'bi-bag-heart-fill' },
};
const FLOAT = ['instagram', 'youtube', 'heart', 'like'];

/**
 * W, Lock screen: the creator's phone, locked, filling with notifications: brand invites,
 * Zap auto-replies, affiliate sales, storefront orders, approvals and payments. Each new one
 * slides in on top and pushes the rest down, like a busy day on the phone.
 */
const LockScreen = () => {
  const [ref, i] = useStep(NOTIFS.length * HUB_ITEMS.length, STEP_MS, 300);
  const n = Math.max(0, i + 1); // notifications so far
  const list = Array.from({ length: Math.min(n, SHOWN) }, (_, k) => n - 1 - k); // newest first
  const wall = HUB_ITEMS[Math.floor(n / NOTIFS.length) % HUB_ITEMS.length];

  return (
    <div ref={ref} className="hv2-lx hv2-cx hv2-lock" aria-hidden="true">
      <div className="hv2-tour__glow" />

      {FLOAT.map((f, k) => (
        <span key={f} className={`hv2-ls__float hv2-lock__float--${k}`}>
          <span className={`hv2-lx__bubble hv2-lx__bubble--${f}`}>
            <i className={`bi ${PLATFORM_ICON[f]}`} />
          </span>
        </span>
      ))}

      <div className="hv2-tour__phone hv2-lock__phone">
        <div className="hv2-lock__screen">
          <AnimatePresence initial={false}>
            <motion.div key={wall.id} className="hv2-lock__wall" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...optimizedImg(wall.image, 320)} alt="" />
            </motion.div>
          </AnimatePresence>
          <div className="hv2-lock__clock">
            <i className="bi bi-lock-fill" />
            <strong>9:41</strong>
          </div>
          <div className="hv2-lock__list">
            <AnimatePresence initial={false}>
              {list.map((idx) => {
                const nt = NOTIFS[idx % NOTIFS.length];
                const brand = HUB_ITEMS[Math.floor(idx / NOTIFS.length) % HUB_ITEMS.length].brand;
                const app = APP[nt.app];
                return (
                  <motion.div
                    key={idx}
                    layout
                    className="hv2-lock__note"
                    initial={{ opacity: 0, y: -24, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <span className={`hv2-lock__app${app.dark ? ' is-dark' : ''}`}>
                      {app.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={app.img} alt="" />
                      ) : (
                        <i className={`bi ${app.icon}`} />
                      )}
                    </span>
                    <span>
                      <small>
                        {app.name} <em>now</em>
                      </small>
                      <strong>{nt.title(brand)}</strong>
                      <span>{typeof nt.body === 'function' ? nt.body(brand) : nt.body}</span>
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LockScreen;
