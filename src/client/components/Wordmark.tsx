// The SIDES wordmark: chunky tilted block letters wearing the toy-arena
// sticker treatment — fat ink outline, solid offset shadow — split the way
// the game is split: Ember-warm on the left, Tide-cool on the right, gold
// pivot letter in the middle. Letters are pinned with textLength so the
// layout holds on every platform's fallback font.

import { PALETTE } from '../lib/view';

const FONT_STACK = '"Arial Black", "Archivo Black", "Helvetica Neue", system-ui, sans-serif';

type GradName = 'ember' | 'gold' | 'tide';

const GRADS: Record<GradName, readonly [string, string]> = {
  ember: ['#FFA05C', '#FF6B35'],
  gold: ['#FFE29A', '#FFC93D'],
  tide: ['#5CEAD9', '#12C2B0'],
};

/** Per-letter sticker: x/width pin the advance, c centers it, by is the
 *  baseline, rot the toy tilt, grad the camp fill. */
const LETTERS = [
  { ch: 'S', c: 22, w: 32, by: 44, rot: -7, grad: 'ember' },
  { ch: 'I', c: 52, w: 14, by: 42, rot: 4, grad: 'ember' },
  { ch: 'D', c: 82, w: 32, by: 45, rot: -4, grad: 'gold' },
  { ch: 'E', c: 120, w: 29, by: 42, rot: 5, grad: 'tide' },
  { ch: 'S', c: 157, w: 32, by: 44, rot: -6, grad: 'tide' },
] as const;

export const Wordmark = ({ height, className }: { height: number; className?: string }) => (
  <svg
    viewBox="0 0 180 60"
    style={{ height, width: height * 3, display: 'block' }}
    className={className}
    role="img"
    aria-label="SIDES"
  >
    <defs>
      {(Object.keys(GRADS) as GradName[]).map((name) => (
        <linearGradient key={name} id={`wm-${name}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={GRADS[name][0]} />
          <stop offset="1" stopColor={GRADS[name][1]} />
        </linearGradient>
      ))}
    </defs>
    {LETTERS.map((l) => (
      <g key={l.c}>
        {/* solid offset shadow, sticker-style */}
        <text
          x={l.c + 3}
          y={l.by + 4}
          transform={`rotate(${l.rot} ${l.c + 3} ${l.by + 4})`}
          textAnchor="middle"
          fontSize={44}
          fontWeight={900}
          fontFamily={FONT_STACK}
          textLength={l.w}
          lengthAdjust="spacingAndGlyphs"
          fill={PALETTE.outline}
        >
          {l.ch}
        </text>
        {/* outlined gradient face */}
        <text
          x={l.c}
          y={l.by}
          transform={`rotate(${l.rot} ${l.c} ${l.by})`}
          textAnchor="middle"
          fontSize={44}
          fontWeight={900}
          fontFamily={FONT_STACK}
          textLength={l.w}
          lengthAdjust="spacingAndGlyphs"
          fill={`url(#wm-${l.grad})`}
          stroke={PALETTE.outline}
          strokeWidth={3}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {l.ch}
        </text>
      </g>
    ))}
  </svg>
);