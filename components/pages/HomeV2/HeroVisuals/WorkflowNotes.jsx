'use client';
import { useSiteLoaded } from '@/components/SiteLoader';
import StatsCard from './StatsCard';

// The same workflow notifications as the page loader (components/loader/Scenes.jsx):
// the platform's own steps, no made-up numbers.
const NOTES = [
  { icon: 'bi-person-plus-fill', text: 'New collab request', pos: 'tl' },
  { icon: 'bi-check-circle-fill', text: 'Content approved', pos: 'tr' },
  { icon: 'bi-broadcast', text: 'Campaign is live', pos: 'ml' },
  { icon: 'bi-wallet-fill', text: 'Payment received', pos: 'br' },
];

/**
 * M, Stats + updates: the live Stats card hero with the loader's workflow notifications
 * popping in around the ring once the loader opens, then gently floating.
 */
const WorkflowNotes = () => {
  const loaded = useSiteLoaded();
  return (
    <StatsCard>
      <div className={`hv2-notes${loaded ? ' is-in' : ''}`} aria-hidden="true">
        {NOTES.map((n, i) => (
          <div key={n.text} className={`hv2-note hv2-note--${n.pos}`} style={{ '--d': `${0.6 + i * 0.35}s` }}>
            <i className={`bi ${n.icon}`} />
            {n.text}
          </div>
        ))}
      </div>
    </StatsCard>
  );
};

export default WorkflowNotes;
