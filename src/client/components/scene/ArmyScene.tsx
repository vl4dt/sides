// The muster scene: two armies face off across the field while the poll is
// open. Camp sizes are secret until the Count, so the hidden ranks are misty
// silhouettes with "?" banners — but the side you vote for gets ONE bright
// soldier standing tall as your marker. When counts reveal (COUNT phase /
// battle day), chunky soldier ranks appear with a "×N" count sticker.
// Same hybrid composition as the other scenes: stretchy backdrop +
// container-% positioned pieces. Placeholder art for the hand-drawn swap.

import type { CampId } from '../../../shared/game';
import { CAMP_COLORS, PALETTE } from '../../lib/view';
import { SpriteFigure } from './SpriteFigure';
import { CAMP_ROSTER, rosterAt } from './cast';
import rankUrl from '../../assets/kenney/rank/gold-007.png';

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

/** A "?" shroud standing in for a hidden rank of soldiers. */
const MysteryRank = ({ camp, tall }: { camp: CampId; tall: boolean }) => {
  const c = CAMP_COLORS[camp];
  return (
    <div
      className="absolute bottom-0 left-1/2 -translate-x-1/2"
      style={{ height: tall ? '100%' : '82%', aspectRatio: '60 / 100' }}
    >
      <svg viewBox="0 0 60 100" className="h-full w-full" aria-hidden>
        <path
          d="M 18 96 Q 12 60 22 44 Q 14 40 18 30 Q 12 22 22 16 Q 26 6 38 10 Q 50 8 48 24 Q 56 34 46 44 Q 54 62 46 96 Z"
          fill={c.deep}
          opacity="0.55"
        >
          <animate attributeName="opacity" values="0.4;0.62;0.4" dur="2.8s" repeatCount="indefinite" />
        </path>
        <text x="31" y="58" textAnchor="middle" fontSize="30" fontWeight="900" fill={c.bright} opacity="0.8">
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
      {/* stretchy backdrop — same field as the arena */}
      <svg viewBox="0 0 880 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="as-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#241B48" />
            <stop offset="100%" stopColor="#141026" />
          </linearGradient>
        </defs>
        <rect width="880" height="150" fill="url(#as-sky)" />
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
            <MysteryRank camp="A" tall />
            <div
              className="absolute bottom-0"
              style={{ left: '58%', height: '72%', aspectRatio: '60 / 100' }}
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
            <MysteryRank camp="B" tall />
            <div
              className="absolute bottom-0"
              style={{ right: '58%', height: '72%', aspectRatio: '60 / 100' }}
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