import { useId } from 'react';

/** Glass orbit aligned to the original 1670 × 941 crew artwork.
 *  The crew's transparent WebP paints above this layer, naturally occluding
 *  the ring behind the purple assistant and its task card. */
export function PurpleAssistantOrbit() {
  const edgeId = useId();
  const glowId = useId();

  return (
    <svg
      viewBox="0 0 1670 941"
      className="crew-purple-orbit"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={edgeId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#e9ceff" />
          <stop offset=".48" stopColor="#bd9bea" />
          <stop offset="1" stopColor="#a484e3" />
        </linearGradient>
        <filter id={glowId} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="4.3" />
        </filter>
      </defs>
      <g transform="rotate(-23 1402 181)" fill="none">
        <ellipse cx="1402" cy="181" rx="238" ry="104" stroke="#b88ff2" strokeOpacity=".38" strokeWidth="28" filter={`url(#${glowId})`} />
        <ellipse cx="1402" cy="181" rx="238" ry="104" stroke={`url(#${edgeId})`} strokeWidth="13" strokeOpacity=".82" />
        <ellipse cx="1402" cy="181" rx="238" ry="104" stroke="#f5eaff" strokeWidth="4" strokeOpacity=".95" />
        <ellipse cx="1402" cy="181" rx="207" ry="76" stroke="#c6a5ee" strokeOpacity=".40" strokeWidth="21" filter={`url(#${glowId})`} />
        <ellipse cx="1402" cy="181" rx="207" ry="76" stroke="#b89be8" strokeWidth="9" strokeOpacity=".84" />
        <ellipse cx="1402" cy="181" rx="207" ry="76" stroke="#f8eeff" strokeWidth="3.2" strokeOpacity=".94" />
      </g>
    </svg>
  );
}
