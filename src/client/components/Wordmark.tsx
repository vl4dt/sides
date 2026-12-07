// The SIDES wordmark: chunky tilted block letters wearing the toy-arena
// sticker treatment — fat ink outline, solid offset shadow — split the way
// the game is split: Ember-warm on the left, Tide-cool on the right, gold
// pivot letter in the middle. The closing E·S always stand mirrored — the
// wordmark's two sides facing off — in fixed positions; the sticker shadow
// still falls down-right on every letter, mirrored or not. Letters are
// pinned with textLength so the layout holds on every platform's fallback
// font.

import { PALETTE } from '../lib/view';

// Luckiest Guy first: hand-drawn balloon caps give the sticker wordmark its
// toy-arena personality; the chunky fallbacks keep it bold if the webfont
// hasn't swapped in yet.
const FONT_STACK =
  '"Luckiest Guy", "Arial Black", "Archivo Black", "Helvetica Neue", system-ui, sans-serif';

type GradName = 'ember' | 'gold' | 'tide';

const GRADS: Record<GradName, readonly [string, string]> = {
  ember: ['#FFA05C', '#FF6B35'],
  gold: ['#FFE29A', '#FFC93D'],
  tide: ['#5CEAD9', '#12C2B0'],
};

/** Per-letter sticker: c centers it, by is the baseline, w pins the advance,
 *  rot the toy tilt, grad the camp fill, flip mirrors the glyph in place. */
const LETTERS = [
  { ch: 'S', c: 22, w: 32, by: 44, rot: -7, grad: 'ember', flip: false },
  { ch: 'I', c: 52, w: 14, by: 42, rot: 4, grad: 'ember', flip: false },
  { ch: 'D', c: 82, w: 32, by: 45, rot: -4, grad: 'gold', flip: false },
  { ch: 'E', c: 120, w: 31, by: 42, rot: 5, grad: 'tide', flip: true },
  { ch: 'S', c: 157, w: 32, by: 44, rot: -6, grad: 'tide', flip: true },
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
    {LETTERS.map((l) => {
      // Mirror the flipped glyphs around their own center FIRST, then apply
      // the toy tilt — so every letter keeps the same on-screen tilt and the
      // shadow keeps the same down-right offset, mirrored or not.
      const place = (x: number, y: number) =>
        `translate(${x} ${y}) rotate(${l.rot})${l.flip ? ' scale(-1 1)' : ''}`;
      return (
        <g key={l.c}>
          {/* solid offset shadow, sticker-style */}
          <text
            x={0}
            y={0}
            transform={place(l.c + 3, l.by + 4)}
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
          {/* outlined gradient face — thicker ink for small-size legibility */}
          <text
            x={0}
            y={0}
            transform={place(l.c, l.by)}
            textAnchor="middle"
            fontSize={44}
            fontWeight={900}
            fontFamily={FONT_STACK}
            textLength={l.w}
            lengthAdjust="spacingAndGlyphs"
            fill={`url(#wm-${l.grad})`}
            stroke={PALETTE.outline}
            strokeWidth={3.5}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {l.ch}
          </text>
        </g>
      );
    })}
  </svg>
);