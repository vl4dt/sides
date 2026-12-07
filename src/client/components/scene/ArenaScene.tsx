// The battleground: a night arena — moon, distant spires, flickering torches,
// camp banners, a watching crowd, drifting sparks — with the two duellists
// standing on their mounds. The sky/ground backdrop stretches to fill any
// container (gradients and silhouettes tolerate distortion), while every
// "thing" (fighters, torches, banners, mounds, moon) is an absolutely
// positioned piece sized in container-% so the composition never crops,
// no matter the card's aspect ratio. Placeholder art for the hand-drawn swap.

import type { CampId } from '../../../shared/game';
import { CAMP_COLORS, PALETTE } from '../../lib/view';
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

/** Standing torch: bowl, flickering two-layer flame, warm glow. viewBox 28x100. */
const TorchArt = () => (
  <svg viewBox="0 0 28 100" className="h-full w-full" style={{ overflow: 'visible' }} aria-hidden>
    <rect x="11.5" y="28" width="5" height="72" rx="2" fill="#3A3155" />
    <path d="M 4 22 L 24 22 L 19 32 L 9 32 Z" fill="#57496F" />
    <g transform="translate(14 22)">
      <circle cx="0" cy="-8" r="15" fill="#FF8A3D" opacity="0.14">
        <animate attributeName="opacity" values="0.08;0.2;0.08" dur="1.3s" repeatCount="indefinite" />
      </circle>
      <path d="M 0 -22 Q 8 -10 4 -2 Q 0 -8 -4 -2 Q -8 -10 0 -22" fill="#FF8A3D">
        <animateTransform
          attributeName="transform"
          type="scale"
          values="1 1;1.15 0.85;0.9 1.1;1 1"
          dur="0.9s"
          repeatCount="indefinite"
        />
      </path>
      <path d="M 0 -13 Q 5 -5 2 -1 Q 0 -4 -2 -1 Q -5 -5 0 -13" fill="#FFC94D">
        <animateTransform
          attributeName="transform"
          type="scale"
          values="1 1;0.85 1.2;1.1 0.9;1 1"
          dur="0.7s"
          repeatCount="indefinite"
        />
      </path>
    </g>
  </svg>
);

/** Camp banner on a pole, flag waving. viewBox 40x100. */
const BannerArt = ({ tint }: { tint: string }) => (
  <svg viewBox="0 0 40 100" className="h-full w-full" style={{ overflow: 'visible' }} aria-hidden>
    <rect x="0" y="6" width="4" height="94" rx="2" fill="#3A3155" />
    <circle cx="2" cy="4" r="3.5" fill="#FFC94D" />
    <path d="M 4 10 L 38 15 L 33 30 L 38 45 L 4 40 Z" fill={tint}>
      <animateTransform
        attributeName="transform"
        type="skewY"
        values="0;2;0;-2;0"
        dur="3s"
        repeatCount="indefinite"
      />
    </path>
  </svg>
);

/** Silhouetted crowd heads peeking over the ridge; a few pump their fists. */
const CrowdArt = () => (
  <svg
    viewBox="0 0 880 24"
    preserveAspectRatio="none"
    className="h-full w-full"
    aria-hidden
  >
    {Array.from({ length: 33 }, (_, i) => {
      const x = 14 + i * 26;
      const tall = i % 3 === 0;
      return (
        <g key={i}>
          <circle cx={x} cy={tall ? 10 : 12} r="6" fill={i % 2 === 0 ? '#171232' : '#1B1536'} />
          {i % 5 === 2 && (
            <path
              d={`M ${x + 4} 10 L ${x + 9} 0`}
              stroke="#171232"
              strokeWidth="3.5"
              strokeLinecap="round"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                values={`0 ${x + 4} 10;20 ${x + 4} 10;0 ${x + 4} 10`}
                dur="1.4s"
                begin={`${(i % 4) * 0.3}s`}
                repeatCount="indefinite"
              />
            </path>
          )}
        </g>
      );
    })}
  </svg>
);

/** Gold sparks drifting up over the middle of the arena. */
const SparksArt = () => (
  <svg
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    className="h-full w-full"
    aria-hidden
  >
    {[8, 28, 50, 72, 92].map((x, i) => (
      <circle key={i} cx={x} cy="90" r="2.4" fill={PALETTE.gold} opacity="0">
        <animate attributeName="cy" values="95;10" dur="4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.7;0" dur="4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
      </circle>
    ))}
  </svg>
);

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
      bottom: '3.5%',
      height: '58%',
      aspectRatio: '1',
      transform: 'translateX(-50%)',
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

  const leftPct = '27%';
  const rightPct = '73%';

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* stretchy backdrop: sky, washes, spires, ground, mist */}
      <svg
        viewBox="0 0 880 160"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="as-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#241B48" />
            <stop offset="100%" stopColor="#141026" />
          </linearGradient>
          <linearGradient id="as-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E2650" />
            <stop offset="100%" stopColor="#191331" />
          </linearGradient>
        </defs>
        <rect width="880" height="160" fill="url(#as-sky)" />
        {/* camp washes */}
        <ellipse cx="20" cy="6" rx="360" ry="95" fill={CAMP_COLORS.A.base} opacity="0.12" />
        <ellipse cx="860" cy="6" rx="360" ry="95" fill={CAMP_COLORS.B.base} opacity="0.12" />
        {/* distant spires */}
        <path
          d="M 0 100 L 40 62 L 62 100 L 140 100 L 165 74 L 186 100 L 330 100 L 355 80 L 372 100 L 500 100 L 530 66 L 552 100 L 660 100 L 685 78 L 702 100 L 800 100 L 824 60 L 846 100 L 880 100 L 880 160 L 0 160 Z"
          fill="#1C1638"
        />
        {/* ground */}
        <rect x="0" y="100" width="880" height="60" fill="url(#as-ground)" />
        <ellipse cx="440" cy="103" rx="480" ry="10" fill="#3A3163" opacity="0.5" />
        {/* ground mist */}
        <ellipse cx="440" cy="152" rx="460" ry="14" fill="#4A3F78" opacity="0.25">
          <animate attributeName="opacity" values="0.18;0.3;0.18" dur="5s" repeatCount="indefinite" />
        </ellipse>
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

      {/* crowd on the ridge */}
      <div className="absolute inset-x-0" style={{ top: '53.5%', height: '9%' }}>
        <CrowdArt />
      </div>

      {/* banners behind the fighters — camp A left, camp B right */}
      <div className="absolute" style={{ left: '13%', bottom: '10%', height: '64%', aspectRatio: '40 / 100', transform: 'translateX(-50%)' }}>
        <BannerArt tint={CAMP_COLORS.A.base} />
      </div>
      <div
        className="absolute"
        style={{
          right: '13%',
          bottom: '10%',
          height: '64%',
          aspectRatio: '40 / 100',
          transform: 'translateX(50%) scaleX(-1)',
        }}
      >
        <BannerArt tint={CAMP_COLORS.B.base} />
      </div>

      {/* torches flanking the arena */}
      <div className="absolute" style={{ left: '3%', bottom: '8%', height: '58%', aspectRatio: '28 / 100' }}>
        <TorchArt />
      </div>
      <div className="absolute" style={{ right: '3%', bottom: '8%', height: '58%', aspectRatio: '28 / 100' }}>
        <TorchArt />
      </div>

      {/* mounds */}
      <div
        className="absolute rounded-[50%]"
        style={{
          left: leftPct,
          bottom: '1%',
          width: '26%',
          height: '10%',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(ellipse at 50% 30%, #2E2658 0%, #241C46 70%)',
        }}
      />
      <div
        className="absolute rounded-[50%]"
        style={{
          left: rightPct,
          bottom: '1%',
          width: '26%',
          height: '10%',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(ellipse at 50% 30%, #2E2658 0%, #241C46 70%)',
        }}
      />

      {/* sparks over the middle */}
      <div className="absolute" style={{ left: '34%', width: '32%', bottom: '5%', height: '55%' }}>
        <SparksArt />
      </div>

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