// The battlefield-aftermath scene, shown once the day's battle resolves. The
// ground splits into two camp territories (ember-tinted left, tide-tinted
// right) divided by an ink crack; the winner stands tall and celebrates while
// the loser's banner lies broken. Camp chips label each half, and a gold YOU
// marker sits over the viewer's own camp. The gold VICTORY / red DEFEAT
// sticker is a fight card: the viewer's champion and their actual opponent,
// loser lying down — captioned "YOUR PERSONAL DUEL" so it can never be
// misread as the camp war the field depicts.

import type { CampId } from '../../../shared/game';
import { CAMP_COLORS, CAMP_LABEL, PALETTE, campGradient } from '../../lib/view';
import { SpriteFigure } from './SpriteFigure';
import { CAMP_ROSTER, type SpriteChar, type SpritePose } from './cast';
import { KenneyIcon } from '../KenneyIcon';
import medalUrl from '../../assets/kenney/medals/gold-1.png';
import heartBrokenUrl from '../../assets/kenney/icons/heart-broken.png';
import fireUrl from '../../assets/kenney/icons/fire.png';
import dropUrl from '../../assets/kenney/icons/drop.png';
import bannerAUrl from '../../assets/kenney/props/banner.png';
import bannerBUrl from '../../assets/kenney/props/banner-tide.png';
import trophyUrl from '../../assets/kenney/props/trophy.png';
import ruinsUrl from '../../assets/kenney/props/column-damaged.png';
import bricksUrl from '../../assets/kenney/props/bricks.png';
import backdropUrl from '../../assets/kenney/props/arena-backdrop.png';

type AftermathSceneProps = {
  winnerCamp: CampId | null;
  /** The viewer's personal duel result. */
  personal: 'YOU' | 'ENEMY' | 'DRAW' | null;
  /** The camp the viewer belongs to — marks their half of the field with a
   *  YOU chip so the personal sticker can never be misread as the camp war. */
  myCamp?: CampId | null | undefined;
  /** The viewer's enemy slot was held by the Wildling AI (bot), not a human. */
  enemyIsBot?: boolean | undefined;
  height?: number | string;
};

/** Camp banner sprite (Kenney Mini Arena, ink-outlined; Tide hue-swapped). */
const bannerUrl = (camp: CampId): string => (camp === 'A' ? bannerAUrl : bannerBUrl);

/** The winner's banner, standing tall at the field's outer edge. */
const Banner = ({ camp }: { camp: CampId }) => (
  <img src={bannerUrl(camp)} alt="" aria-hidden style={{ height: '100%', width: 'auto', display: 'block' }} />
);

/** The losing camp's banner: toppled onto the ground inside its field. */
const FallenBanner = ({ camp, side }: { camp: CampId; side: 'left' | 'right' }) => (
  <div
    className="absolute bottom-[2%]"
    style={
      side === 'left'
        ? { left: '26%', height: '46%', transformOrigin: '15% 95%', transform: 'rotate(78deg)', filter: 'saturate(0.85) brightness(0.92)' }
        : { right: '26%', height: '46%', transformOrigin: '85% 95%', transform: 'rotate(-78deg) scaleX(-1)', filter: 'saturate(0.85) brightness(0.92)' }
    }
    aria-hidden
  >
    <Banner camp={camp} />
  </div>
);

/** Winner's spoils: the gold trophy at the field's inner edge. */
const Trophy = ({ side }: { side: 'left' | 'right' }) => (
  <img
    src={trophyUrl}
    alt=""
    aria-hidden
    className="absolute bottom-[9%]"
    style={
      side === 'left'
        ? { left: '29%', height: '34%', width: 'auto' }
        : { right: '29%', height: '34%', width: 'auto' }
    }
  />
);

/** Loser's ruins: a snapped column with a rubble pile at its base. */
const Ruins = ({ side }: { side: 'left' | 'right' }) => (
  <>
    <img
      src={ruinsUrl}
      alt=""
      aria-hidden
      className="absolute bottom-[10%]"
      style={side === 'left' ? { left: '1.5%', height: '42%', width: 'auto' } : { right: '1.5%', height: '42%', width: 'auto' }}
    />
    <img
      src={bricksUrl}
      alt=""
      aria-hidden
      className="absolute bottom-[2.5%]"
      style={side === 'left' ? { left: '1%', height: '16%', width: 'auto' } : { right: '1%', height: '16%', width: 'auto' }}
    />
  </>
);

/** Territory label chip — makes each half of the field instantly readable. */
const CampChip = ({ camp, side }: { camp: CampId; side: 'left' | 'right' }) => (
  <div
    className="absolute bottom-[2.5%] flex items-center gap-1 rounded-md px-2 py-px text-[10px] font-black tracking-widest"
    style={{
      ...(side === 'left' ? { left: '17%' } : { right: '17%' }),
      background: campGradient(camp),
      color: PALETTE.onBright,
      border: `2px solid ${PALETTE.outline}`,
      boxShadow: `2px 2px 0 ${PALETTE.outline}`,
    }}
  >
    {side === 'left' ? (
      <KenneyIcon src={fireUrl} size={11} color={PALETTE.onBright} />
    ) : (
      <KenneyIcon src={dropUrl} size={11} color={PALETTE.onBright} />
    )}
    {CAMP_LABEL[camp]}
  </div>
);

/**
 * Victory field — the camp roster celebrating: three different characters in
 * three different poses, all at the same scale, all facing the scene centre.
 * Figures are sized by WIDTH (a share of the field box) so they can never
 * overflow the field horizontally, whatever the scene's aspect ratio.
 */
const Winners = ({ camp }: { camp: CampId }) => {
  const roster = CAMP_ROSTER[camp];
  const lineup: Array<{ char: SpriteChar; pose: SpritePose }> = [
    { char: roster[1], pose: 'flex' },
    { char: roster[0], pose: 'victory' },
    { char: roster[2], pose: 'trick' },
  ];
  const facing = camp === 'A' ? 1 : -1;
  return (
    <div className="absolute inset-0 flex items-end justify-center gap-[2%]">
      {lineup.map((f, i) => (
        <div key={i} className="aspect-square" style={{ width: '31%' }}>
          <SpriteFigure
            char={f.char}
            pose={f.pose}
            facing={facing}
            bobDelay={`${String(i * 0.4)}s`}
          />
        </div>
      ))}
    </div>
  );
};

/**
 * The lost camp: a fallen rank, a cowering citizen, and the camp's own
 * champion caught mid-stagger — three different characters, three different
 * poses, none repeated. Width-sized like the winners so nothing clips.
 */
const Losers = ({ camp }: { camp: CampId }) => {
  const roster = CAMP_ROSTER[camp];
  const loser: SpriteChar = camp === 'A' ? 'loser-a' : 'loser-b';
  const facing = camp === 'A' ? 1 : -1;
  return (
    <div className="absolute inset-0">
      {/* fallen rank, head toward the center line */}
      <div className="absolute bottom-0 left-0 aspect-square" style={{ width: '34%' }}>
        <SpriteFigure char={loser} pose="defeat" facing={facing} still />
      </div>
      {/* one cowering citizen, hunched low in the middle */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 aspect-square"
        style={{ width: '44%', opacity: 0.92 }}
      >
        <SpriteFigure char={roster[1]} pose="guard" facing={facing} still />
      </div>
      {/* the camp's own champion, going down */}
      <div className="absolute bottom-0 right-0 aspect-square" style={{ width: '32%' }}>
        <SpriteFigure char={roster[0]} pose="stagger" facing={facing} still />
      </div>
    </div>
  );
};

type Duelist = { char: SpriteChar; pose: SpritePose };

const ResultSticker = ({
  text,
  fill,
  icon,
  me,
  foe,
}: {
  text: string;
  fill: string;
  icon?: 'medal' | 'heart';
  /** The two actual duelists — loser lies down, winner strikes a pose. This
   *  is the visual answer to "where is MY guy beaten?": they're right here. */
  me?: Duelist | undefined;
  foe?: Duelist | undefined;
}) => (
  <div
    className="absolute left-1/2 top-[4%] flex -translate-x-1/2 -rotate-6 items-center gap-1.5 rounded-xl px-3 py-1"
    style={{
      background: fill,
      color: PALETTE.onBright,
      border: `3.5px solid ${PALETTE.outline}`,
      boxShadow: `4px 4px 0 ${PALETTE.outline}`,
    }}
  >
    {me !== undefined && (
      <div className="h-12 w-12 shrink-0 sm:h-14 sm:w-14">
        <SpriteFigure char={me.char} pose={me.pose} facing={1} still />
      </div>
    )}
    <div className="flex flex-col items-center">
      <span className="flex items-center gap-2 text-2xl font-black tracking-wider">
        {icon === 'medal' && (
          <img src={medalUrl} alt="" aria-hidden style={{ height: 26, width: 'auto' }} />
        )}
        {icon === 'heart' && (
          <KenneyIcon src={heartBrokenUrl} size={22} color={PALETTE.outline} />
        )}
        {text}
      </span>
      {/* the caption is the disambiguator: this sticker is about the viewer's
          own duel, never the camp's war result (the field below shows that) */}
      <span className="-mt-0.5 text-[9px] font-black tracking-[0.2em]">
        YOUR PERSONAL DUEL
      </span>
    </div>
    {foe !== undefined && (
      <div className="h-12 w-12 shrink-0 sm:h-14 sm:w-14">
        <SpriteFigure char={foe.char} pose={foe.pose} facing={-1} still />
      </div>
    )}
  </div>
);

export const AftermathScene = ({ winnerCamp, personal, myCamp, enemyIsBot, height = 150 }: AftermathSceneProps) => {
  const aWon = winnerCamp === 'A';
  const bWon = winnerCamp === 'B';

  // The personal-duel fight card: the viewer's camp champion vs whoever held
  // the enemy slot (opposing champion, or the Wildling when it was a bot).
  // Poses follow the personal result, never the camp war — the loser of the
  // DUEL is the one lying down, even if their camp won the day.
  const meChar: SpriteChar | null = myCamp === 'A' ? 'ember' : myCamp === 'B' ? 'tide' : null;
  const foeChar: SpriteChar | null =
    enemyIsBot === true ? 'wildling' : myCamp === 'A' ? 'tide' : myCamp === 'B' ? 'ember' : null;
  const duelists =
    personal === null || meChar === null || foeChar === null
      ? { me: undefined, foe: undefined }
      : personal === 'YOU'
        ? { me: { char: meChar, pose: 'victory' as SpritePose }, foe: { char: foeChar, pose: 'defeat' as SpritePose } }
        : personal === 'ENEMY'
          ? { me: { char: meChar, pose: 'defeat' as SpritePose }, foe: { char: foeChar, pose: 'victory' as SpritePose } }
          : { me: { char: meChar, pose: 'stagger' as SpritePose }, foe: { char: foeChar, pose: 'stagger' as SpritePose } };

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* night sky + the Kenney Mini Arena backdrop row, dimmed to a ruined
          battlefield at night */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, #33254F 0%, #1A142E 100%)' }}
      />
      <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '30%', height: '58%' }}>
        <img
          src={backdropUrl}
          alt=""
          aria-hidden
          style={{
            height: '100%',
            width: 'auto',
            maxWidth: 'none',
            display: 'block',
            filter: 'brightness(0.55) saturate(0.7)',
            opacity: 0.85,
          }}
        />
      </div>
      {/* scarred ground, split into two camp territories by the crack */}
      <svg viewBox="0 0 880 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <rect x="0" y="94" width="880" height="56" fill="#241C40" />
        <rect x="0" y="94" width="440" height="56" fill={CAMP_COLORS.A.deep} opacity="0.20" />
        <rect x="440" y="94" width="440" height="56" fill={CAMP_COLORS.B.deep} opacity="0.20" />
        <ellipse cx="440" cy="97" rx="480" ry="9" fill="#3A3163" opacity="0.35" />
        {/* the crack: the camp line, drawn in ink */}
        <path
          d="M 440 94 L 431 106 L 449 118 L 435 132 L 446 150"
          fill="none"
          stroke={PALETTE.outline}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>

      {/* banner of the winning camp still flies at its outer edge */}
      {aWon && (
        <div className="absolute" style={{ left: '2%', bottom: '8%', height: '46%' }}>
          <Banner camp="A" />
        </div>
      )}
      {bWon && (
        <div className="absolute" style={{ right: '2%', bottom: '8%', height: '46%', transform: 'scaleX(-1)' }}>
          <Banner camp="B" />
        </div>
      )}
      {/* the losing camp's banner lies broken; on a tie, both do */}
      {aWon && <FallenBanner camp="B" side="right" />}
      {bWon && <FallenBanner camp="A" side="left" />}
      {winnerCamp === null && (
        <>
          <FallenBanner camp="A" side="left" />
          <FallenBanner camp="B" side="right" />
        </>
      )}

      {/* winner's trophy at the field's inner edge; loser's ruins at the margin */}
      {aWon && <Trophy side="left" />}
      {bWon && <Trophy side="right" />}
      {aWon && <Ruins side="right" />}
      {bWon && <Ruins side="left" />}

      {/* territory labels */}
      <CampChip camp="A" side="left" />
      <CampChip camp="B" side="right" />

      {/* the viewer's own half of the field — a gold marker in the outer sky
          corner (clear of the centred result sticker at every width), above
          the viewer's camp chip, so the personal-duel sticker can never be
          misread as the camp's war result */}
      {(myCamp === 'A' || myCamp === 'B') && (
        <div
          className="absolute"
          style={
            myCamp === 'A'
              ? { left: '4%', bottom: '72%' }
              : { right: '4%', bottom: '72%' }
          }
        >
          <span
            className="rounded-md px-2 py-px text-[10px] font-black tracking-widest whitespace-nowrap"
            style={{
              background: PALETTE.gold,
              color: PALETTE.onBright,
              border: `2px solid ${PALETTE.outline}`,
              boxShadow: `2px 2px 0 ${PALETTE.outline}`,
            }}
          >
            YOU ▼
          </span>
        </div>
      )}

      {/* the field */}
      <div className="absolute" style={{ left: '13%', width: '31%', bottom: '8%', height: '64%' }}>
        {aWon ? <Winners camp="A" /> : <Losers camp="A" />}
      </div>
      <div className="absolute" style={{ right: '13%', width: '31%', bottom: '8%', height: '64%' }}>
        {bWon ? <Winners camp="B" /> : <Losers camp="B" />}
      </div>

      {/* tie marker — floats in the gap between the two fields, below the
          result sticker, so narrow inline cards never collide */}
      {winnerCamp === null && (
        <div
          className="absolute top-[52%] left-1/2 -translate-x-1/2 rounded-full px-2.5 py-0.5 text-[10px] font-black tracking-widest"
          style={{ background: PALETTE.panel, color: PALETTE.muted, border: `2px solid ${PALETTE.outline}` }}
        >
          MUTUAL BLOODLETTING
        </div>
      )}

      {/* personal result sticker — now a fight card showing both duelists */}
      {personal === 'YOU' && (
        <ResultSticker text="VICTORY!" fill={PALETTE.gold} icon="medal" me={duelists.me} foe={duelists.foe} />
      )}
      {personal === 'ENEMY' && (
        <ResultSticker text="DEFEAT" fill="#FF5A5A" icon="heart" me={duelists.me} foe={duelists.foe} />
      )}
      {personal === 'DRAW' && (
        <ResultSticker text="DRAW" fill={PALETTE.paper} me={duelists.me} foe={duelists.foe} />
      )}
    </div>
  );
};