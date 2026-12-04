'use client';
import { Link } from '@/lib/router';
import HomeV2 from '..';
import OrbitRing from './OrbitRing';
import TiltedOrbit from './TiltedOrbit';
import RimTour from './RimTour';
import Beams from './Beams';
import TwinOrbits from './TwinOrbits';
import PhoneReel from './PhoneReel';
import PhotoStack from './PhotoStack';
import MorphBlob from './MorphBlob';
import StatsCard from './StatsCard';
import LogoGlobe from './LogoGlobe';
import Hexagon from './Hexagon';
import SunriseArc from './SunriseArc';
import WorkflowNotes from './WorkflowNotes';
import CornerToasts from './CornerToasts';

// Hero design previews, at /home_preview/a-m (noindex): the full home page with a
// different hero visual. Live: N (Corner toasts), the default `Visual` in Hero.jsx. The rest are
// kept as a backup: to switch, import the variant in Hero.jsx and make it the default `Visual`.
export const VARIANTS = {
  a: { name: 'Orbit ring', Visual: OrbitRing },
  b: { name: 'Tilted orbit', Visual: TiltedOrbit },
  c: { name: 'Rim + auto-tour', Visual: RimTour },
  d: { name: 'Connection beams', Visual: Beams },
  e: { name: 'Twin orbits', Visual: TwinOrbits },
  f: { name: 'Phone reel', Visual: PhoneReel },
  g: { name: 'Photo stack', Visual: PhotoStack },
  h: { name: 'Morphing blob', Visual: MorphBlob },
  i: { name: 'Stats card', Visual: StatsCard },
  j: { name: 'Logo globe', Visual: LogoGlobe },
  k: { name: 'Hexagon', Visual: Hexagon },
  l: { name: 'Sunrise arc', Visual: SunriseArc },
  m: { name: 'Stats + updates', Visual: WorkflowNotes },
  n: { name: 'Corner toasts', Visual: CornerToasts },
};

const HeroPreview = ({ variant, className = '' }) => (
  <>
    <HomeV2 className={className} HeroVisual={VARIANTS[variant].Visual} />
    <nav className="nvx-switch" aria-label="Design variations">
      <span>Hero</span>
      {Object.entries(VARIANTS).map(([key, v]) => (
        <Link key={key} to={`/home_preview/${key}`} className={key === variant ? 'is-on' : undefined} aria-current={key === variant ? 'page' : undefined}>
          <strong>{key.toUpperCase()}</strong> {v.name}
        </Link>
      ))}
      <Link to="/">Live home</Link>
    </nav>
  </>
);

export default HeroPreview;
