// Code-drawn duelist figures (SVG groups), the placeholder art the hand-drawn
// swap will replace. Two variants: camp knights (human duellists) and the
// Wildling — a Kenney Monster Builder composite (CC0) wrapped in the same
// thick-ink sticker treatment. Art is drawn in a 100x120 box with feet at
// y=118, so callers can place it with a transform like
// `translate(cx feet) scale(s) translate(-50 -118)`.

import { useId } from 'react';

import armGreen from '../../assets/kenney/monster/arm_greenC.png';
import bodyGreen from '../../assets/kenney/monster/body_greenC.png';
import eyebrowB from '../../assets/kenney/monster/eyebrowB.png';
import eyeYellow from '../../assets/kenney/monster/eye_yellow.png';
import hornLarge from '../../assets/kenney/monster/detail_green_horn_large.png';
import legGreen from '../../assets/kenney/monster/leg_greenD.png';
import mouthB from '../../assets/kenney/monster/mouthB.png';

export type DuelistArtProps = {
  variant: 'knight' | 'wildling';
  /** Camp hex for the knight tint. */
  tint: string;
  /** Brighten the figure (selected / your turn). */
  glow?: boolean | undefined;
};

/** A camp knight: plumed helm, cape, raised sword. Faces right. */
const Knight = ({ tint, glow }: { tint: string; glow: boolean }) => {
  const id = useId().replaceAll(':', '');
  const steel = '#C9D2E8';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-cape`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tint} />
          <stop offset="100%" stopColor="#1A1533" />
        </linearGradient>
        <linearGradient id={`${id}-blade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor={steel} />
        </linearGradient>
      </defs>
      {/* cape */}
      <path d="M 38 44 Q 20 70 24 104 L 44 96 Z" fill={`url(#${id}-cape)`} opacity="0.9" />
      {/* legs */}
      <rect x="40" y="86" width="8" height="30" rx="3" fill="#2A2344" />
      <rect x="54" y="86" width="8" height="30" rx="3" fill="#221C3A" />
      {/* torso */}
      <path d="M 36 52 Q 50 44 64 52 L 62 90 Q 50 96 38 90 Z" fill={tint} />
      <path d="M 36 52 Q 50 44 64 52 L 63 66 Q 50 72 37 66 Z" fill="#FFFFFF" opacity="0.14" />
      {/* belt */}
      <rect x="37" y="82" width="26" height="5" rx="2" fill="#1A1533" />
      {/* back arm */}
      <rect x="30" y="58" width="7" height="22" rx="3.5" fill="#2A2344" />
      {/* sword arm raised */}
      <rect
        x="63"
        y="46"
        width="7"
        height="20"
        rx="3.5"
        fill="#2A2344"
        transform="rotate(-32 66 56)"
      />
      {/* sword */}
      <g transform="rotate(-32 78 44)">
        <rect x="76" y="10" width="4" height="34" rx="2" fill={`url(#${id}-blade)`} />
        <rect x="71" y="42" width="14" height="4" rx="2" fill="#FFC94D" />
        <rect x="76.5" y="46" width="3" height="8" rx="1.5" fill="#7A5A10" />
      </g>
      {/* helm */}
      <circle cx="50" cy="36" r="12" fill={steel} />
      <rect x="42" y="33" width="16" height="5" rx="2.5" fill="#1A1533" />
      {/* plume */}
      <path d="M 50 24 Q 58 12 66 16 Q 60 20 56 28 Z" fill={tint} />
      {glow && (
        <circle cx="50" cy="60" r="34" fill={tint} opacity="0.18">
          <animate attributeName="opacity" values="0.10;0.24;0.10" dur="1.8s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
};

// --- Wildling: Kenney Monster Builder composite (CC0) -------------------
// Parts measured tight (no transparent padding); positions are in the same
// 100x120 figure box. Draw order: legs, back arm, horns (behind head),
// body, front arm, face. A dilated alpha silhouette underneath gives the
// whole composite the thick ink outline used everywhere else.

type WildPart = {
  href: string;
  x: number;
  y: number;
  w: number;
  aspect: number;
  flip?: boolean;
  rot?: number;
  eye?: boolean;
};

const WILD_PARTS: WildPart[] = [
  // legs: back leg mirrored (foot points back), front leg steps forward
  { href: legGreen, x: 24, y: 86, w: 18, aspect: 71 / 122, flip: true },
  { href: legGreen, x: 50, y: 86, w: 18, aspect: 71 / 122 },
  // back claw arm, mirrored
  { href: armGreen, x: 4, y: 52, w: 21, aspect: 98 / 181, flip: true },
  // horns, planted behind the head
  { href: hornLarge, x: 31, y: 12, w: 15, aspect: 40 / 42, flip: true, rot: -12 },
  { href: hornLarge, x: 53, y: 12, w: 15, aspect: 40 / 42, rot: 12 },
  // hunched body
  { href: bodyGreen, x: 22, y: 26, w: 56, aspect: 141 / 194 },
  // front claw arm
  { href: armGreen, x: 74, y: 52, w: 21, aspect: 98 / 181 },
  // angry brows + burning gold eyes + fangs
  { href: eyebrowB, x: 31, y: 38, w: 13, aspect: 52 / 33, rot: 16 },
  { href: eyebrowB, x: 52, y: 38, w: 13, aspect: 52 / 33, rot: -16 },
  { href: eyeYellow, x: 32, y: 46, w: 12, aspect: 64 / 69, eye: true },
  { href: eyeYellow, x: 51, y: 46, w: 12, aspect: 64 / 69, eye: true },
  { href: mouthB, x: 40, y: 63, w: 19, aspect: 70 / 34 },
];

const WildParts = ({ eyePulse }: { eyePulse: boolean }) => (
  <g>
    {WILD_PARTS.map((p, i) => {
      const h = p.w / p.aspect;
      let transform: string | undefined;
      if (p.rot !== undefined || p.flip) {
        const bits: string[] = [];
        if (p.rot !== undefined) bits.push(`rotate(${p.rot} ${p.x + p.w / 2} ${p.y + h / 2})`);
        if (p.flip) bits.push(`translate(${2 * p.x + p.w} 0) scale(-1 1)`);
        transform = bits.join(' ');
      }
      return (
        <g key={i} transform={transform}>
          <image href={p.href} x={p.x} y={p.y} width={p.w} height={h}>
            {eyePulse && p.eye && (
              <animate attributeName="opacity" values="1;0.6;1" dur="2.2s" repeatCount="indefinite" />
            )}
          </image>
        </g>
      );
    })}
  </g>
);

/** The Wildling: horned, clawed Monster-Builder brute with burning gold eyes. */
const Wildling = ({ glow }: { glow: boolean }) => {
  const id = useId().replaceAll(':', '');
  return (
    <g>
      <defs>
        <filter id={`${id}-ink`} x="-15%" y="-15%" width="130%" height="130%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="fat" />
          <feFlood floodColor="#171034" result="inkColor" />
          <feComposite in="inkColor" in2="fat" operator="in" />
        </filter>
      </defs>
      {/* ink outline: dilated silhouette behind the parts */}
      <g filter={`url(#${id}-ink)`}>
        <WildParts eyePulse={false} />
      </g>
      <WildParts eyePulse />
      {glow && (
        <circle cx="50" cy="62" r="34" fill="#FFC94D" opacity="0.12">
          <animate attributeName="opacity" values="0.06;0.18;0.06" dur="1.8s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
};

/**
 * The duelist as a bare SVG group (drawn in a 100x120 box, feet at y=118).
 * Place inside a parent <svg> with a transform; `bob` adds a gentle idle
 * hover so the fighter feels alive without any CSS.
 */
export const DuelistArt = ({
  variant,
  tint,
  glow = false,
  facing = 1,
  bob = true,
  bobDelay = '0s',
}: DuelistArtProps & {
  facing?: 1 | -1 | undefined;
  bob?: boolean | undefined;
  bobDelay?: string | undefined;
}) => (
  <g>
    {bob && (
      <animateTransform
        attributeName="transform"
        type="translate"
        values="0 0; 0 -4; 0 0"
        dur="2.6s"
        begin={bobDelay}
        repeatCount="indefinite"
      />
    )}
    <g transform={facing === -1 ? 'scale(-1 1) translate(-100 0)' : undefined}>
      {variant === 'knight' ? <Knight tint={tint} glow={glow} /> : <Wildling glow={glow} />}
    </g>
  </g>
);