'use client';
import { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { optimizedImg } from '@/components/ui/Img';
import { heroOrbit } from './content';
import { EASE } from './motion';

export const HUB_ITEMS = heroOrbit.items;

// Widest each hero image is shown, in CSS px (for the image optimizer).
const SHOT_PX = 400; // campaign still filling the centre circle
const LOGO_PX = 280; // ClanConnect logo in the centre
const BRAND_PX = 96; // brand logo in an orbit chip or the stats card
const shotProps = (item) => optimizedImg(item.image, SHOT_PX);

/**
 * Shared state for the hero's brand hub: hovering or focusing a logo shows its campaign,
 * clicking or tapping pins it (tap again to unpin), leaving the visual drops the hover.
 * Campaign stills are fetched the first time the pointer or focus reaches the visual.
 */
export const useCampaignHub = () => {
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = hovered ?? pinned;

  const warmed = useRef(false);
  const warm = useCallback(() => {
    if (warmed.current) return;
    warmed.current = true;
    // Same srcset/sizes as the <img>, so the browser fetches the file it will use.
    HUB_ITEMS.forEach((item) => {
      const p = shotProps(item);
      const img = new Image();
      if (p.srcSet) Object.assign(img, { sizes: p.sizes, srcset: p.srcSet });
      img.src = p.src;
    });
  }, []);

  const chipProps = (i) => ({
    type: 'button',
    'aria-label': `Show the ${HUB_ITEMS[i].brand} campaign`,
    'aria-pressed': pinned === i,
    onMouseEnter: () => setHovered(i),
    onFocus: () => setHovered(i),
    onBlur: () => setHovered(null),
    onClick: () => setPinned((p) => (p === i ? null : i)),
  });

  const rootProps = {
    onPointerEnter: warm,
    onFocusCapture: warm,
    onMouseLeave: () => setHovered(null),
  };

  return { active, chipProps, rootProps, warm };
};

/** Brand logo inside a chip button. */
export const BrandLogo = ({ item }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img {...optimizedImg(item.logo, BRAND_PX, { srcSet: item.logoSrcSet })} alt="" />
);

/** Crossfades the ClanConnect logo and the active campaign's still. */
export const CenterSwap = ({ item, children }) => (
  <AnimatePresence initial={false}>
    {item ? (
      <motion.div
        key={item.id}
        className="hv2-hub__shot"
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...shotProps(item)} alt={`Creator from the ${item.brand} campaign`} />
        {children?.(item)}
      </motion.div>
    ) : (
      <motion.div
        key="logo"
        className="hv2-hub__logo"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...optimizedImg(heroOrbit.logo, LOGO_PX)} alt="ClanConnect" fetchPriority="high" />
      </motion.div>
    )}
  </AnimatePresence>
);
