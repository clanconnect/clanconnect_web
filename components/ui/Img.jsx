/**
 * Drop-in replacement for raw <img>, backed by next/image.
 *
 * The site sizes images entirely through SCSS classes and stores its ~700 image
 * paths as plain strings, so the two things next/image needs -- intrinsic
 * dimensions and a `sizes` hint -- are resolved here instead of at every call
 * site:
 *
 *   - Dimensions come from lib/generated/image-manifest.json (measured at build
 *     time by scripts/generate-image-manifest.mjs). They set the aspect ratio so
 *     the browser can reserve layout space; the rendered size still comes from
 *     the existing CSS.
 *   - `sizes` is passed only by call sites that know their layout (the card
 *     grids, the banners). It is deliberately NOT defaulted -- see the comment
 *     on the `sizes` prop below for why a default corrupts small images. Where
 *     it matters, pass one, e.g.
 *     sizes="(max-width: 575px) 100vw, (max-width: 991px) 50vw, 33vw".
 *
 * Not marked 'use client' on purpose, so it works in both server and client
 * components.
 */
import React from "react";
import NextImage, { getImageProps } from "next/image";
import manifest from "@/lib/generated/image-manifest.json";

const isRemote = (src) => /^https?:\/\//i.test(src);

/** Looks up build-time measured dimensions for a public/ path. */
export function getIntrinsicSize(src) {
  if (!src || isRemote(src)) return null;
  const key = src.split(/[?#]/)[0];
  const dims = manifest[key] || manifest[`/${key.replace(/^\/+/, "")}`];
  return dims ? { width: dims[0], height: dims[1] } : null;
}

/**
 * Props for a plain <img> that loads through the Next image optimizer (AVIF/WebP,
 * resized), without changing the markup or CSS around it:
 *
 *   <img {...optimizedImg(src, 120)} alt="" loading="lazy" />
 *
 * `display` is the widest the image is ever shown, in CSS px. Pass the old
 * `srcSet` ("logo@2x.png 2x, logo@3x.png 3x") when there is one: its largest file
 * becomes the optimizer's source. `cover` is the box height for an object-fit: cover
 * photo: a photo wider than its box is drawn at that height, so it needs
 * height * aspect px of width, not just the box width. `remote: true` optimizes an
 * https image from a host in next.config's remotePatterns (our S3 buckets); its size
 * is unknown, so it should sit in a box that CSS sizes.
 *
 * Layout is unchanged: a fixed px `sizes` lays the image out at
 * min(display, the widest its old files ever laid out at, i.e. width / density), so
 * logos sized only by max-width/max-height keep their size (no x-descriptor quirk,
 * see Img below). The old sets are not consistent (some 3x files are the 2x or 1x
 * file), hence the max over all of them. Remote, SVG or unmeasured sources come
 * back unchanged.
 */
export function optimizedImg(src, display, { srcSet, cover, remote = false } = {}) {
  if (remote && /^https:\/\//i.test(src || "")) {
    const { props } = getImageProps({ src, alt: "", fill: true, sizes: `${Math.round(display)}px` });
    return { ...trimSrcSet(props.srcSet, display, Infinity), sizes: props.sizes };
  }
  const files = [{ path: src, density: 1 }].concat(
    (srcSet || "")
      .split(",")
      .map((c) => c.trim().split(/\s+/))
      .filter(([path, d]) => path && /^\d+(\.\d+)?x$/.test(d || ""))
      .map(([path, d]) => ({ path, density: parseFloat(d) }))
  );
  const measured = files
    .map((f) => ({ ...f, size: /\.svg(?:[?#]|$)/i.test(f.path) ? null : getIntrinsicSize(f.path) }))
    .filter((f) => f.size);
  if (!measured.length || !measured.some((f) => f.path === src)) return { src, srcSet };

  const best = measured.reduce((a, b) => (b.size.width > a.size.width ? b : a));
  const laidOut = Math.max(...measured.map((f) => f.size.width / f.density));
  const needed = cover ? Math.max(display, (cover * best.size.width) / best.size.height) : display;
  const cssWidth = Math.max(1, Math.round(Math.min(needed, laidOut)));
  const { props } = getImageProps({
    src: best.path,
    alt: "",
    width: best.size.width,
    height: best.size.height,
    sizes: `${cssWidth}px`,
  });
  return { ...trimSrcSet(props.srcSet, cssWidth, best.size.width), sizes: props.sizes };
}

// Next lists every configured width; keep only the 1x/2x/3x screen candidates
// (never past the source's own width, which the optimizer will not upscale).
function trimSrcSet(srcSet, cssWidth, maxWidth) {
  const all = srcSet.split(", ").map((entry) => ({ entry, w: parseInt(entry.slice(entry.lastIndexOf(" ") + 1), 10) }));
  const pick = (target) => all.find((c) => c.w >= Math.min(target, maxWidth)) || all[all.length - 1];
  return {
    src: pick(cssWidth * 2).entry.split(" ")[0],
    srcSet: [...new Set([1, 2, 3].map((dpr) => pick(cssWidth * dpr).entry))].join(", "),
  };
}

const RawImg = ({ src, alt, priority, className, style, ...rest }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={src}
    alt={alt}
    loading={priority ? "eager" : "lazy"}
    decoding="async"
    fetchPriority={priority ? "high" : undefined}
    className={className}
    style={style}
    {...rest}
  />
);

const Img = ({
  src,
  alt = "",
  width,
  height,
  sizes,
  fill = false,
  priority = false,
  // Logos/icons sized purely via CSS max-width/max-height (no literal width
  // or height anywhere in the stylesheet, and possibly switching which axis
  // governs across breakpoints) hit a next/image + HiDPI quirk: with both
  // axes left at the reset's `width:auto;height:auto`, the browser asks for
  // an `x2` srcset candidate the source can't satisfy, the optimizer just
  // re-serves the original file for that slot, and the browser -- reading it
  // as "2x" -- halves the reported natural size. A plain <img> has no
  // density-descriptor srcset to misread, so it doesn't hit this at all --
  // exactly how these elements rendered before the next/image migration.
  // `raw` opts a call site into that path deliberately, same as the
  // (unrelated) automatic fallback below for sources with no manifest entry.
  raw = false,
  className,
  style,
  ...rest
}) => {
  if (!src) return null;

  if (raw) {
    return <RawImg src={src} alt={alt} priority={priority} className={className} style={style} {...rest} />;
  }

  // `fill` is for images in a fixed-size, positioned box (object-fit: cover
  // cards). Dimensions are irrelevant there, so hand off directly.
  if (fill) {
    return (
      <NextImage
        src={src}
        alt={alt}
        fill
        sizes={sizes || "100vw"}
        priority={priority}
        className={className}
        style={style}
        {...rest}
      />
    );
  }

  const intrinsic = getIntrinsicSize(src);

  // Several call sites carry over a single `width` (or `height`) attribute from
  // the old markup, where the browser derived the other from the file. Mixing an
  // explicit width with the *intrinsic* height would set a wrong aspect ratio,
  // so derive the missing side from the real one instead.
  let resolvedWidth = width ?? intrinsic?.width;
  let resolvedHeight = height ?? intrinsic?.height;
  if (intrinsic && width != null && height == null) {
    resolvedHeight = Math.round((Number(width) * intrinsic.height) / intrinsic.width);
  } else if (intrinsic && height != null && width == null) {
    resolvedWidth = Math.round((Number(height) * intrinsic.width) / intrinsic.height);
  }

  // Unmeasurable source (remote URL with no explicit dimensions, or a path built
  // at runtime). Fall back to a plain <img> rather than guessing an aspect ratio
  // and distorting it -- still lazy, just not resized. Use `fill` at the call
  // site when the container has a fixed box and you want these optimized too.
  if (!resolvedWidth || !resolvedHeight) {
    return <RawImg src={src} alt={alt} priority={priority} className={className} style={style} {...rest} />;
  }

  return (
    <NextImage
      src={src}
      alt={alt}
      width={resolvedWidth}
      height={resolvedHeight}
      // Only pass `sizes` when the call site actually knows the layout.
      //
      // Defaulting it is a trap: `sizes` switches next/image to a
      // width-descriptor srcset, and a `sizes` containing a vw unit narrows the
      // candidates to deviceSizes (>= 640px here). The optimizer never upscales,
      // so for a source narrower than that -- every logo, badge and icon -- a
      // candidate advertised as "640w" actually returns the original 186px file.
      // The browser trusts the descriptor, back-computes the density, and lays
      // the image out at 186/(640/186) ~= 54px. Omitting `sizes` instead yields
      // an `x`-descriptor srcset (1x/2x of the intrinsic width), which is both
      // honest and exactly how the plain <img> behaved.
      sizes={sizes}
      priority={priority}
      className={className}
      style={style}
      {...rest}
    />
  );
};

export default Img;
