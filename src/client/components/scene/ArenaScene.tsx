// The battleground: a clean night field — the same stretchy backdrop as the
// muster scene (hill silhouettes, flat ground, dashed center line) plus the
// moon and the two duellists standing on the field. Everything is absolutely
// positioned and sized in container-%, so the composition never crops,
// whatever the card's aspect ratio.

import type { CampId } from '../../../shared/game';
import { CAMP_COLORS } from '../../lib/view';
import { SpriteFigure } from './SpriteFigure';
import { type SpriteChar, type SpritePose } from './cast';

type ArenaSceneProps = {
  myCamp: CampId | null;
  enemyIsBot: boolean;
  yourTurn: boolean;
  /** Rendered height of the scene in px (or '100%' to fill the parent). */
  height?: number | string;
  /** Transient card-play poses (see useCardReaction); default to idle. */
  leftPose?: SpritePose | undefined;
  rightPose?: SpritePose | undefined;
};

/** A duelist placed at `leftPct`, standing on the ground line. */
const Fighter = ({
  leftPct,
  char,
  facing,
  pose,
  glow,
  bobDelay,
}: {
  leftPct: string;
  char: SpriteChar;
  facing: 1 | -1;
  pose: SpritePose;
  glow?: boolean | undefined;
  bobDelay?: string | undefined;
}) => (
  <div
    className="absolute"
    style={{
      left: leftPct,
      bottom: '6%',
      height: '70%',
      aspectRatio: '1',
      transform: 'translateX(-50%)',
      zIndex: 2,
    }}
  >
    <SpriteFigure
      char={char}
      pose={pose}
      facing={facing}
      glow={glow}
      bobDelay={bobDelay}
      still={pose !== 'idle'}
    />
  </div>
);

export const ArenaScene = ({
  myCamp,
  enemyIsBot,
  yourTurn,
  height = 170,
  leftPose = 'idle',
  rightPose = 'idle',
}: ArenaSceneProps) => {
  // Canonical layout: camp A (Ember) ALWAYS stands left, camp B (Tide) right —
  // matching the war meter and name rows. "You" simply light up on your side,
  // and the Wildling bot holds whichever side the enemy camp occupies.
  const enemyCamp: CampId | null = myCamp === null ? null : myCamp === 'A' ? 'B' : 'A';

  const leftPct = '32%';
  const rightPct = '68%';

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* stretchy backdrop — the same clean field as the muster scene */}
      <svg viewBox="0 0 880 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="arena-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#241B48" />
            <stop offset="100%" stopColor="#141026" />
          </linearGradient>
        </defs>
        <rect width="880" height="150" fill="url(#arena-sky)" />
        <ellipse cx="20" cy="4" rx="360" ry="85" fill={CAMP_COLORS.A.base} opacity="0.12" />
        <ellipse cx="860" cy="4" rx="360" ry="85" fill={CAMP_COLORS.B.base} opacity="0.12" />
        <path
          d="M 0 96 L 44 58 L 68 96 L 180 96 L 205 72 L 224 96 L 360 96 L 388 68 L 408 96 L 560 96 L 588 62 L 610 96 L 720 96 L 745 74 L 762 96 L 880 96 L 880 150 L 0 150 Z"
          fill="#1C1638"
        />
        <rect x="0" y="94" width="880" height="56" fill="#1E1839" />
        <ellipse cx="440" cy="97" rx="480" ry="9" fill="#3A3163" opacity="0.4" />
        {/* contested center line */}
        <path d="M 440 98 L 440 150" stroke="#3A3155" strokeWidth="3" strokeDasharray="6 8" />
      </svg>

      {/* moon */}
      <div
        className="absolute rounded-full"
        style={{
          left: '50%',
          top: '9%',
          height: '24%',
          aspectRatio: '1',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(circle at 42% 38%, #FFFDF4 0%, #F7F2E7 55%, #E3DCCB 100%)',
          boxShadow: '0 0 55px 22px rgba(247, 242, 231, 0.22)',
        }}
      />

      {/* fighters — A-side left, B-side right; the bot plays the enemy side.
          facing: sprites render facing screen-left, so the left fighter is
          mirrored (facing 1) to face the right one, and vice versa. */}
      <Fighter
        leftPct={leftPct}
        char={enemyIsBot && enemyCamp === 'A' ? 'wildling' : 'ember'}
        facing={1}
        pose={leftPose}
        glow={yourTurn && myCamp === 'A'}
      />
      <Fighter
        leftPct={rightPct}
        char={enemyIsBot && enemyCamp === 'B' ? 'wildling' : 'tide'}
        facing={-1}
        pose={rightPose}
        bobDelay="1.2s"
        glow={yourTurn && myCamp === 'B'}
      />
    </div>
  );
};