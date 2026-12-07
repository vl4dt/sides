// The battleground: a night arena — moon, a Kenney Mini Arena backdrop row
// (walls, columns, a gate, pines), the tiled arena floor, camp banners,
// flickering torches and drifting sparks — with the two duellists standing on
// the tiles. Everything is absolutely positioned and sized in container-%,
// so the composition never crops, whatever the card's aspect ratio.

import type { CampId } from '../../../shared/game';
import { CAMP_COLORS, PALETTE } from '../../lib/view';
import { SpriteFigure } from './SpriteFigure';
import { type SpriteChar, type SpritePose } from './cast';
import bannerAUrl from '../../assets/kenney/props/banner.png';
import bannerBUrl from '../../assets/kenney/props/banner-tide.png';
import backdropUrl from '../../assets/kenney/props/arena-backdrop.png';
import floorUrl from '../../assets/kenney/props/arena-floor.png';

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
      bottom: '4%',
      height: '72%',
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

  const leftPct = '27%';
  const rightPct = '73%';

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* sky */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, #241B48 0%, #141026 100%)' }}
      />
      {/* camp washes — a faint home tint on each half */}
      <div
        className="absolute inset-y-0 left-0"
        style={{ width: '50%', background: `radial-gradient(ellipse at 0% 0%, ${CAMP_COLORS.A.base} 0%, transparent 70%)`, opacity: 0.14 }}
      />
      <div
        className="absolute inset-y-0 right-0"
        style={{ width: '50%', background: `radial-gradient(ellipse at 100% 0%, ${CAMP_COLORS.B.base} 0%, transparent 70%)`, opacity: 0.14 }}
      />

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

      {/* Kenney Mini Arena backdrop row — walls, columns, gate and pines,
          standing behind the arena floor */}
      <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '8%', height: '58%' }}>
        <img
          src={backdropUrl}
          alt=""
          aria-hidden
          style={{ height: '100%', width: 'auto', maxWidth: 'none', display: 'block', opacity: 0.9 }}
        />
      </div>

      {/* tiled arena floor over a solid ground base — the strip PNG is
          transparent between tiles, so the base keeps the sky from showing
          through the gaps */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{ height: '26%', background: 'linear-gradient(180deg, #2E2650 0%, #191331 100%)' }}
      />
      <div className="absolute inset-x-0 bottom-0 flex justify-center">
        <img
          src={floorUrl}
          alt=""
          aria-hidden
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
      </div>

      {/* banners behind the fighters — the same Kenney Mini Arena sprites as
          the aftermath, swaying gently; camp A left, camp B right */}
      <div className="absolute" style={{ left: '13%', bottom: '10%', height: '52%', transform: 'translateX(-50%)' }}>
        <div style={{ height: '100%', transformOrigin: '50% 95%', animation: 'bannerSway 3.4s ease-in-out infinite' }}>
          <img src={bannerAUrl} alt="" aria-hidden style={{ height: '100%', width: 'auto', display: 'block' }} />
        </div>
      </div>
      <div
        className="absolute"
        style={{ right: '13%', bottom: '10%', height: '52%', transform: 'translateX(50%) scaleX(-1)' }}
      >
        <div style={{ height: '100%', transformOrigin: '50% 95%', animation: 'bannerSway 3.8s ease-in-out infinite reverse' }}>
          <img src={bannerBUrl} alt="" aria-hidden style={{ height: '100%', width: 'auto', display: 'block' }} />
        </div>
      </div>

      {/* torches flanking the arena */}
      <div className="absolute" style={{ left: '3%', bottom: '8%', height: '58%', aspectRatio: '28 / 100' }}>
        <TorchArt />
      </div>
      <div className="absolute" style={{ right: '3%', bottom: '8%', height: '58%', aspectRatio: '28 / 100' }}>
        <TorchArt />
      </div>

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