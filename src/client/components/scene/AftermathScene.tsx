// The battlefield-aftermath scene, shown once the day's battle resolves.
// The camp that won the vote stands tall with raised spears and its banner
// still flying; the losing camp is littered with fallen soldiers — plus one
// kneeling survivor, because some of your lot always make it home. A tie
// reads as a mutual bloodbath: nobody stands. A gold VICTORY / red DEFEAT
// sticker reflects the viewer's personal duel result. Placeholder art for
// the hand-drawn swap.

import type { CampId } from '../../../shared/game';
import { CAMP_COLORS, PALETTE } from '../../lib/view';
import { SpriteFigure } from './SpriteFigure';
import { CAMP_ROSTER, type SpriteChar } from './cast';
import { KenneyIcon } from '../KenneyIcon';
import medalUrl from '../../assets/kenney/medals/gold-1.png';
import heartBrokenUrl from '../../assets/kenney/icons/heart-broken.png';

type AftermathSceneProps = {
  winnerCamp: CampId | null;
  /** The viewer's personal duel result. */
  personal: 'YOU' | 'ENEMY' | 'DRAW' | null;
  height?: number | string;
};

const Banner = ({ camp }: { camp: CampId }) => {
  const c = CAMP_COLORS[camp];
  return (
    <svg viewBox="0 0 44 100" className="h-full w-full" style={{ overflow: 'visible' }} aria-hidden>
      <rect x="0" y="8" width="4" height="92" rx="2" fill="#3A3155" />
      <circle cx="2" cy="6" r="3.5" fill={PALETTE.gold} />
      <path d="M 4 12 L 40 17 L 35 32 L 40 47 L 4 42 Z" fill={c.base} />
    </svg>
  );
};

/** Victory field — the camp roster in mixed celebration poses, arms up. */
const Winners = ({ camp, flipped }: { camp: CampId; flipped: boolean }) => {
  const roster = CAMP_ROSTER[camp];
  const lineup: Array<{ char: (typeof roster)[number]; pose: 'flex' | 'victory'; h: number }> = [
    { char: roster[1], pose: 'flex', h: 0.82 },
    { char: roster[0], pose: 'victory', h: 1 },
    { char: roster[2], pose: 'flex', h: 0.82 },
  ];
  return (
    <div className="absolute inset-0 flex items-end justify-center gap-[3%]">
      {lineup.map((f, i) => (
        <div
          key={i}
          className="h-full"
          style={{ height: `${f.h * 100}%`, aspectRatio: '1' }}
        >
          <SpriteFigure
            char={f.char}
            pose={f.pose}
            facing={flipped ? -1 : 1}
            bobDelay={`${i * 0.4}s`}
          />
        </div>
      ))}
    </div>
  );
};

/** The lost camp: a fallen survivor, their fallen champion, one cowering citizen. */
const Losers = ({ camp }: { camp: CampId }) => {
  const roster = CAMP_ROSTER[camp];
  const loser: SpriteChar = camp === 'A' ? 'loser-a' : 'loser-b';
  const champ = roster[0];
  return (
    <div className="absolute inset-0">
      {/* fallen rank, heads toward the center line */}
      <div className="absolute bottom-0 left-0" style={{ height: '46%', aspectRatio: '1' }}>
        <SpriteFigure char={loser} pose="defeat" facing={camp === 'B' ? -1 : 1} still />
      </div>
      <div
        className="absolute bottom-[8%] right-0"
        style={{ height: '40%', aspectRatio: '1', marginLeft: 'auto' }}
      >
        {/* the camp's own champion, down for the count */}
        <SpriteFigure char={champ} pose="defeat" facing={camp === 'B' ? 1 : -1} still />
      </div>
      {/* one cowering citizen, hunched low */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ height: '58%', aspectRatio: '1', opacity: 0.92 }}
      >
        <SpriteFigure char={roster[1]} pose="guard" facing={camp === 'B' ? -1 : 1} still />
      </div>
    </div>
  );
};

const ResultSticker = ({ text, fill, icon }: { text: string; fill: string; icon?: 'medal' | 'heart' }) => (
  <div
    className="absolute left-1/2 top-[8%] flex -translate-x-1/2 -rotate-6 items-center gap-2 rounded-xl px-4 py-1 text-2xl font-black tracking-wider"
    style={{
      background: fill,
      color: PALETTE.onBright,
      border: `3.5px solid ${PALETTE.outline}`,
      boxShadow: `4px 4px 0 ${PALETTE.outline}`,
    }}
  >
    {icon === 'medal' && (
      <img src={medalUrl} alt="" aria-hidden style={{ height: 26, width: 'auto' }} />
    )}
    {icon === 'heart' && (
      <KenneyIcon src={heartBrokenUrl} size={22} color={PALETTE.outline} />
    )}
    {text}
  </div>
);

export const AftermathScene = ({ winnerCamp, personal, height = 150 }: AftermathSceneProps) => {
  const aWon = winnerCamp === 'A';
  const bWon = winnerCamp === 'B';

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* backdrop — smoke haze instead of a clean sky */}
      <svg viewBox="0 0 880 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="am-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#33254F" />
            <stop offset="100%" stopColor="#1A142E" />
          </linearGradient>
        </defs>
        <rect width="880" height="150" fill="url(#am-sky)" />
        <ellipse cx="180" cy="30" rx="240" ry="42" fill="#4A3B6E" opacity="0.35">
          <animate attributeName="cx" values="180;230;180" dur="9s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="700" cy="42" rx="260" ry="46" fill="#4A3B6E" opacity="0.3">
          <animate attributeName="cx" values="700;650;700" dur="11s" repeatCount="indefinite" />
        </ellipse>
        {/* scarred ground */}
        <rect x="0" y="94" width="880" height="56" fill="#241C40" />
        <ellipse cx="440" cy="97" rx="480" ry="9" fill="#3A3163" opacity="0.35" />
        <path d="M 300 108 L 340 116 M 420 120 L 470 112 M 560 106 L 600 114" stroke="#171034" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      </svg>

      {/* banner of the winning camp still flies; a tie loses both */}
      {aWon && (
        <div className="absolute" style={{ left: '10%', bottom: '10%', height: '60%', aspectRatio: '44 / 100', transform: 'translateX(-50%)' }}>
          <Banner camp="A" />
        </div>
      )}
      {bWon && (
        <div
          className="absolute"
          style={{ right: '10%', bottom: '10%', height: '60%', aspectRatio: '44 / 100', transform: 'translateX(50%) scaleX(-1)' }}
        >
          <Banner camp="B" />
        </div>
      )}

      {/* the field */}
      <div className="absolute" style={{ left: '13%', width: '31%', bottom: '8%', height: '64%' }}>
        {aWon ? <Winners camp="A" flipped={false} /> : <Losers camp="A" />}
      </div>
      <div className="absolute" style={{ right: '13%', width: '31%', bottom: '8%', height: '64%' }}>
        {bWon ? <Winners camp="B" flipped /> : <Losers camp="B" />}
      </div>

      {/* tie marker — both fields smolder */}
      {winnerCamp === null && (
        <div
          className="absolute bottom-[3%] left-1/2 -translate-x-1/2 rounded-full px-2.5 py-0.5 text-[10px] font-black tracking-widest"
          style={{ background: PALETTE.panel, color: PALETTE.muted, border: `2px solid ${PALETTE.outline}` }}
        >
          MUTUAL BLOODLETTING
        </div>
      )}

      {/* personal result sticker */}
      {personal === 'YOU' && <ResultSticker text="VICTORY!" fill={PALETTE.gold} icon="medal" />}
      {personal === 'ENEMY' && <ResultSticker text="DEFEAT" fill="#FF5A5A" icon="heart" />}
      {personal === 'DRAW' && <ResultSticker text="DRAW" fill={PALETTE.paper} />}
    </div>
  );
};