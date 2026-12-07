// The muster scene: two armies face off across the NIGHT DESERT while the
// poll is open — the same sky, mesas and sand as the aftermath, so the day's
// two halves read as one world. Camp sizes are secret until the Count, so the
// hidden ranks are hooded desert sentinels (planted staff, pulsing beacon
// tip, "?" badge) — but the side you vote for gets ONE bright soldier
// standing tall as your marker. When counts reveal (COUNT phase / battle
// day), chunky soldier ranks appear with a "×N" count sticker.
// Same hybrid composition as the other scenes: stretchy backdrop +
// container-% positioned pieces.

import type { CampId } from '../../../shared/game';
import { CAMP_COLORS, PALETTE } from '../../lib/view';
import { SpriteFigure } from './SpriteFigure';
import { CAMP_ROSTER, rosterAt } from './cast';
import rankUrl from '../../assets/kenney/rank/gold-007.png';
import cactusTallUrl from '../../assets/kenney/desert/desert-cactus-tall.png';
import rockStackUrl from '../../assets/kenney/desert/desert-rock-stack.png';

type ArmySceneProps = {
  /** Voter tallies. `null` while the poll is secret — render misty ranks. */
  countA: number | null;
  countB: number | null;
  myCamp: CampId | null;
  height?: number;
};

const MAX_SPRITES = 6;

const Banner = ({ camp, lit }: { camp: CampId; lit: boolean }) => {
  const c = CAMP_COLORS[camp];
  return (
    <svg viewBox="0 0 44 100" className="h-full w-full" style={{ overflow: 'visible' }} aria-hidden>
      <rect x="0" y="8" width="4" height="92" rx="2" fill="#3A3155" />
      <circle cx="2" cy="6" r="3.5" fill={PALETTE.gold} />
      <path d="M 4 12 L 40 17 L 35 32 L 40 47 L 4 42 Z" fill={c.base}>
        <animateTransform
          attributeName="transform"
          type="skewY"
          values="0;1.6;0;-1.6;0"
          dur="3.4s"
          repeatCount="indefinite"
        />
      </path>
      {lit && (
        <circle cx="22" cy="30" r="18" fill={c.base} opacity="0.22">
          <animate attributeName="opacity" values="0.12;0.3;0.12" dur="1.6s" repeatCount="indefinite" />
        </circle>
      )}
    </svg>
  );
};

/** A hooded desert sentinel with a planted staff and a pulsing beacon tip —
 *  stands in for a hidden rank of soldiers until the Count reveals them. */
const MysteryRank = ({ camp, tall }: { camp: CampId; tall: boolean }) => {
  const c = CAMP_COLORS[camp];
  return (
    <div
      className="absolute bottom-0 left-1/2 -translate-x-1/2"
      style={{ height: tall ? '100%' : '82%', aspectRatio: '60 / 100' }}
    >
      <svg viewBox="0 0 60 100" className="h-full w-full" aria-hidden>
        <g fill={c.deep} opacity="0.62">
          <animate attributeName="opacity" values="0.48;0.7;0.48" dur="2.8s" repeatCount="indefinite" />
          {/* planted staff */}
          <rect x="44.5" y="12" width="3" height="86" rx="1.5" />
          {/* hooded head: egg shape with a pointed hood tip */}
          <path d="M 24 5 Q 32 6 33 15 Q 33.5 22 28.5 25 L 19.5 25 Q 15 22 15.5 15 Q 16.5 6 24 5 Z" />
          {/* shoulders flowing into a hemmed cloak */}
          <path d="M 24 24 C 17 25 13.5 30 12.5 37 C 10 52 8.5 74 8 98 L 40 98 C 39.5 74 38 52 35.5 37 C 34.5 30 31 25 24 24 Z" />
        </g>
        {/* beacon tip */}
        <circle cx="46" cy="9.5" r="3.6" fill={c.bright} opacity="0.9">
          <animate attributeName="opacity" values="0.5;0.95;0.5" dur="2.2s" repeatCount="indefinite" />
        </circle>
        <text x="23" y="76" textAnchor="middle" fontSize="24" fontWeight="900" fill={c.bright} opacity="0.85">
          ?
        </text>
      </svg>
    </div>
  );
};

/** One visible soldier sprite — the camp's champion, flipped to face the enemy. */
const Soldier = ({ camp }: { camp: CampId }) => (
  <div className="h-full w-full">
    <SpriteFigure
      char={camp === 'A' ? 'ember' : 'tide'}
      pose="idle"
      facing={camp === 'B' ? -1 : 1}
      still
    />
  </div>
);

/** A row of up-to-MAX sprites — the camp roster cycled for variety — plus an "×N" sticker. */
const Ranks = ({ camp, count }: { camp: CampId; count: number }) => {
  const shown = count <= 0 ? 0 : Math.min(count, MAX_SPRITES);
  const c = CAMP_COLORS[camp];
  const roster = CAMP_ROSTER[camp];
  return (
    <div className="absolute inset-0">
      {shown > 0 && (
        <div className="absolute inset-x-0 bottom-0 flex h-full items-end justify-center gap-[2%]">
          {Array.from({ length: shown }, (_, i) => (
            <div
              key={i}
              className="h-full"
              style={{
                aspectRatio: '60 / 100',
                transform: i % 2 === 1 ? 'translateY(4%) scale(0.9)' : undefined,
              }}
            >
              <div className="h-full w-full">
                <SpriteFigure
                  char={rosterAt(roster, i)}
                  pose="idle"
                  facing={camp === 'B' ? -1 : 1}
                  still
                />
              </div>
            </div>
          ))}
        </div>
      )}
      <div
        className="absolute -top-[14%] left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg px-2 py-0.5 text-[13px] font-black leading-tight"
        style={{
          background: c.base,
          color: '#FFF7EA',
          border: `2.5px solid ${PALETTE.outline}`,
          boxShadow: `2.5px 2.5px 0 ${PALETTE.outline}`,
        }}
      >
        {/* gold rank insignia (Kenney Ranks Pack, CC0) */}
        <img
          src={rankUrl}
          alt=""
          aria-hidden
          style={{ height: 13, width: 'auto', display: 'block' }}
        />
        ×{count}
      </div>
    </div>
  );
};

export const ArmyScene = ({ countA, countB, myCamp, height = 150 }: ArmySceneProps) => {
  const revealed = countA !== null && countB !== null;

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* stretchy backdrop — the same night desert as the aftermath */}
      <svg viewBox="0 0 880 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="as-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2C2160" />
            <stop offset="55%" stopColor="#1E1745" />
            <stop offset="100%" stopColor="#171132" />
          </linearGradient>
          <linearGradient id="as-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#63506B" />
            <stop offset="45%" stopColor="#443860" />
            <stop offset="100%" stopColor="#1E1740" />
          </linearGradient>
        </defs>
        <rect width="880" height="150" fill="url(#as-sky)" />
        {/* fixed stars (deterministic) */}
        {[
          [60, 22], [140, 52], [230, 14], [320, 40], [410, 26], [500, 56],
          [590, 18], [680, 44], [760, 24], [110, 74], [470, 78], [840, 60],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1.1} fill="#F5EFD8" opacity={0.35 + (i % 3) * 0.18} />
        ))}
        {/* high moon with a soft halo */}
        <circle cx="806" cy="26" r="19" fill="#F7F2E7" opacity="0.12" />
        <circle cx="806" cy="26" r="13" fill="#F7F2E7" />
        {/* flat-topped mesa skyline on the horizon */}
        <path
          d="M 0 96 L 0 80 L 22 80 L 30 62 L 78 62 L 86 84 L 150 84 L 158 96 L 236 96 L 244 76 L 296 76 L 304 96 L 386 96 L 394 68 L 446 68 L 454 92 L 540 92 L 548 80 L 594 80 L 602 96 L 676 96 L 686 64 L 744 64 L 754 86 L 818 86 L 828 96 L 880 96 Z"
          fill="#262052"
          opacity="0.85"
        />
        {/* night sand */}
        <rect x="0" y="96" width="880" height="54" fill="url(#as-sand)" />
        {/* camp tints on each half */}
        <ellipse cx="60" cy="122" rx="330" ry="34" fill={CAMP_COLORS.A.base} opacity="0.12" />
        <ellipse cx="820" cy="122" rx="330" ry="34" fill={CAMP_COLORS.B.base} opacity="0.12" />
        {/* horizon ink line */}
        <rect x="0" y="95" width="880" height="2" fill={PALETTE.outline} opacity="0.5" />
        {/* contested center: the ink crack, like the aftermath */}
        <path
          d="M 440 98 L 434 118 L 446 134 L 438 150"
          fill="none"
          stroke={PALETTE.outline}
          strokeWidth="2.5"
          opacity="0.8"
        />
      </svg>

      {/* tiny scenery in the open margin between banner and ranks —
          same pipeline as the aftermath, on the horizon line */}
      <div className="absolute" style={{ left: '9.5%', bottom: '30%', width: '6.5%', aspectRatio: '1' }}>
        <img src={cactusTallUrl} alt="" aria-hidden draggable={false} className="h-full w-full object-contain" />
      </div>
      <div className="absolute" style={{ right: '9.5%', bottom: '31%', width: '6%', aspectRatio: '1' }}>
        <img src={rockStackUrl} alt="" aria-hidden draggable={false} className="h-full w-full object-contain" />
      </div>

      {/* banners — my camp flies lit */}
      <div
        className="absolute"
        style={{ left: '6%', bottom: '8%', height: '64%', aspectRatio: '44 / 100', transform: 'translateX(-50%)' }}
      >
        <Banner camp="A" lit={myCamp === 'A'} />
      </div>
      <div
        className="absolute"
        style={{
          right: '6%',
          bottom: '8%',
          height: '64%',
          aspectRatio: '44 / 100',
          transform: 'translateX(50%) scaleX(-1)',
        }}
      >
        <Banner camp="B" lit={myCamp === 'B'} />
      </div>

      {/* the two armies */}
      <div className="absolute" style={{ left: '16%', width: '28%', bottom: '8%', height: '62%' }}>
        {revealed ? (
          <Ranks camp="A" count={countA ?? 0} />
        ) : (
          <>
            <div
              className="absolute bottom-0"
              style={{ left: '22%', height: '100%', aspectRatio: '60 / 100' }}
            >
              <MysteryRank camp="A" tall />
            </div>
            <div
              className="absolute bottom-0"
              style={{ left: '62%', height: '72%', aspectRatio: '60 / 100' }}
            >
              <MysteryRank camp="A" tall={false} />
            </div>
            {myCamp === 'A' && (
              <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2"
                style={{ height: '78%', aspectRatio: '60 / 100' }}
              >
                <Soldier camp="A" />
              </div>
            )}
          </>
        )}
      </div>
      <div className="absolute" style={{ right: '16%', width: '28%', bottom: '8%', height: '62%' }}>
        {revealed ? (
          <Ranks camp="B" count={countB ?? 0} />
        ) : (
          <>
            <div
              className="absolute bottom-0"
              style={{ right: '22%', height: '100%', aspectRatio: '60 / 100' }}
            >
              <MysteryRank camp="B" tall />
            </div>
            <div
              className="absolute bottom-0"
              style={{ right: '62%', height: '72%', aspectRatio: '60 / 100' }}
            >
              <MysteryRank camp="B" tall={false} />
            </div>
            {myCamp === 'B' && (
              <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2"
                style={{ height: '78%', aspectRatio: '60 / 100' }}
              >
                <Soldier camp="B" />
              </div>
            )}
          </>
        )}
      </div>

      {/* secret-until-the-count hint */}
      {!revealed && (
        <div
          className="absolute bottom-[3%] left-1/2 -translate-x-1/2 rounded-full px-2.5 py-0.5 text-[10px] font-black tracking-widest"
          style={{
            background: PALETTE.panel,
            color: PALETTE.muted,
            border: `2px solid ${PALETTE.outline}`,
          }}
        >
          SIZES SECRET UNTIL THE COUNT
        </div>
      )}
    </div>
  );
};