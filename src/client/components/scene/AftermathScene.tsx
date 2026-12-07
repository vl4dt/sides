// The battlefield-aftermath scene, shown once the day's battle resolves.
// One clean night field, two camp halves divided by an ink crack. Each half
// tells TWO stories at once:
//   - the camp war: the BIG banner up top is YOUR camp's war result
//     (VICTORY!/DEFEAT), mirrored by the champion's pose below;
//   - your personal duel: YOUR fighter stands on your half under a gold YOU
//     badge, in the pose YOU won or lost in, with the result spelled out in
//     the banner caption — so a personal victory on a losing camp (or vice
//     versa) is never a contradiction on screen.
// The fight-card sticker shows the two actual duelists.

import type { CSSProperties, ReactNode } from 'react';
import type { CampId } from '../../../shared/game';
import { CAMP_COLORS, PALETTE, campGradient } from '../../lib/view';
import { SpriteFigure } from './SpriteFigure';
import { CAMP_ROSTER, rosterAt, type SpriteChar, type SpritePose } from './cast';
import { KenneyIcon } from '../KenneyIcon';
import medalUrl from '../../assets/kenney/medals/gold-1.png';
import heartBrokenUrl from '../../assets/kenney/icons/heart-broken.png';
import fireUrl from '../../assets/kenney/icons/fire.png';
import dropUrl from '../../assets/kenney/icons/drop.png';
import cactusTallUrl from '../../assets/kenney/desert/desert-cactus-tall.png';
import cactusMidUrl from '../../assets/kenney/desert/desert-cactus-mid.png';
import cactusBabyUrl from '../../assets/kenney/desert/desert-cactus-baby.png';
import rockStackUrl from '../../assets/kenney/desert/desert-rock-stack.png';
import bushUrl from '../../assets/kenney/desert/desert-bush.png';

type AftermathSceneProps = {
  winnerCamp: CampId | null;
  /** The viewer's personal duel result. */
  personal: 'YOU' | 'ENEMY' | 'DRAW' | null;
  /** The camp the viewer belongs to — their fighter stands on their half
   *  under a gold YOU badge, in their personal-duel pose. */
  myCamp?: CampId | null | undefined;
  /** The viewer's enemy slot was held by the Wildling AI (bot), not a human. */
  enemyIsBot?: boolean | undefined;
  /** The day's camp names — the field labels use these, not EMBER/TIDE. */
  nameA?: string | undefined;
  nameB?: string | undefined;
  height?: number | string;
};

/** Fixed star field for the night sky (deterministic, no randomness). */
const StarsArt = () => (
  <svg
    viewBox="0 0 400 160"
    preserveAspectRatio="none"
    className="absolute inset-x-0 top-0"
    style={{ height: '52%' }}
    aria-hidden
  >
    {[
      [18, 22, 1.4], [52, 60, 1], [86, 14, 1.1], [120, 88, 0.9], [150, 38, 1.3],
      [188, 70, 0.9], [216, 18, 1.2], [250, 52, 1], [286, 96, 0.9], [312, 30, 1.3],
      [344, 64, 1], [376, 20, 1.2], [66, 110, 0.8], [232, 120, 0.8], [358, 108, 0.8],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#F5EFD8" opacity={0.35 + (i % 3) * 0.18} />
    ))}
  </svg>
);

/** Distant mesa silhouettes on the horizon — the night desert's skyline. */
const MesasArt = () => (
  <svg
    viewBox="0 0 400 40"
    preserveAspectRatio="none"
    className="absolute inset-x-0"
    style={{ bottom: '38%', height: '11%' }}
    aria-hidden
  >
    <path
      d="M 0 40 L 0 30 L 14 30 L 22 14 L 54 14 L 60 30 L 96 30 L 104 22 L 128 22 L 134 34 L 176 34 L 182 40 Z M 400 40 L 400 28 L 388 28 L 380 10 L 342 10 L 336 26 L 300 26 L 292 34 L 262 34 L 256 40 Z"
      fill="#262052"
      opacity="0.85"
    />
  </svg>
);

/** Desert scenery standing on the horizon behind the crowd — rendered in the
 *  same Freestyle-ink pipeline as the characters (pipeline/render/render-props.py,
 *  bottom-anchored so `bottom` grounds them). Placement avoids the champions'
 *  head zones (roughly the inner 22–48% and 52–76% of the scene): props live
 *  at the outer margins so nothing reads as part of a character. */
const DesertProps = () => {
  const props: { src: string; side: 'left' | 'right'; pos: string; bottom: string; width: string }[] = [
    // left margin: tall saguaro + stacked-rock formation
    { src: cactusTallUrl, side: 'left', pos: '2%', bottom: '34%', width: '11%' },
    { src: rockStackUrl, side: 'left', pos: '14.5%', bottom: '34.5%', width: '9%' },
    // right margin: mid saguaro, baby cactus, dry brush — kept above/outside
    // head height of the figures
    { src: cactusMidUrl, side: 'right', pos: '2%', bottom: '34%', width: '10%' },
    { src: cactusBabyUrl, side: 'right', pos: '13.5%', bottom: '35.5%', width: '6%' },
    { src: bushUrl, side: 'right', pos: '24%', bottom: '35.5%', width: '6.5%' },
  ];
  return (
    <>
      {props.map((p, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            [p.side]: p.pos,
            bottom: p.bottom,
            width: p.width,
            aspectRatio: '1',
            zIndex: 0,
          } as CSSProperties}
        >
          <img src={p.src} alt="" aria-hidden draggable={false} className="h-full w-full object-contain" />
        </div>
      ))}
    </>
  );
};

/** Soft ink shadow pooling under a figure on the ground plane. */
const Shadow = ({ width, height, center }: { width: string; height: string; center: string }) => (
  <div
    className="absolute bottom-0"
    style={{
      width,
      height,
      left: center,
      transform: 'translateX(-50%)',
      borderRadius: '50%',
      background: 'radial-gradient(ellipse at 50% 50%, rgba(10, 6, 26, 0.5) 0%, transparent 70%)',
    }}
    aria-hidden
  />
);

/** A posed figure planted on the ground plane, sized by width. Width-based
 *  sizing (not height) is deliberate: the half-panels are much wider than
 *  tall relative to the figures, so height-sized squares overflowed their
 *  panel and the two innermost figures collided across the crack. */
const Figure = ({
  width,
  char,
  pose,
  facing,
  bobDelay,
  badge,
  z = 2,
}: {
  width: string;
  char: SpriteChar;
  pose: SpritePose;
  facing: 1 | -1;
  bobDelay?: string | undefined;
  badge?: boolean | undefined;
  z?: number | undefined;
}) => (
  <div
    style={{ width, aspectRatio: '1', zIndex: z, position: 'relative' }}
  >
    {/* Shadow matches the pose's footprint: a fallen body is wide, low and
        off-centre in its sprite canvas; standing bodies are slim. */}
    {pose === 'defeat' ? (
      <Shadow width="52%" height="9%" center={facing === 1 ? '31%' : '69%'} />
    ) : (
      <Shadow width="40%" height="11%" center="48%" />
    )}
    <SpriteFigure
      char={char}
      pose={pose}
      facing={facing}
      bobDelay={bobDelay}
      still={pose !== 'victory' && pose !== 'flex'}
    />
    {badge === true && (
      <span
        className="absolute left-1/2 -translate-x-1/2 rounded-md px-1.5 text-[9px] font-black tracking-widest whitespace-nowrap"
        style={{
          // hugging the figure: above the head when standing, but collapsed
          // and crouching poses sit low in the sprite canvas, so the badge
          // drops down onto the body instead of floating in the sky
          top:
            pose === 'defeat' || pose === 'stagger'
              ? '46%'
              : pose === 'guard'
                ? '22%'
                : '-20%',
          background: PALETTE.gold,
          color: PALETTE.onBright,
          border: `2px solid ${PALETTE.outline}`,
          boxShadow: `2px 2px 0 ${PALETTE.outline}`,
          zIndex: 6,
        }}
      >
        YOU
      </span>
    )}
  </div>
);

/** Territory label chip — colors + camp icon only (the war-meter legend is
 *  the single place camp names appear; the chip icon matches the legend
 *  pill's icon). The viewer's own half wears a gold YOU sticker, so
 *  "which side am I on" never depends on reading anything. */
const CampChip = ({
  camp,
  side,
  mine,
}: {
  camp: CampId;
  side: 'left' | 'right';
  mine?: boolean | undefined;
}) => (
  <div
    className="absolute bottom-[2.5%] flex items-center gap-1 rounded-md px-2 py-px"
    style={{
      ...(side === 'left' ? { left: '4%' } : { right: '4%' }),
      background: campGradient(camp),
      border: `2px solid ${PALETTE.outline}`,
      boxShadow: `2px 2px 0 ${PALETTE.outline}`,
    }}
  >
    {mine && (
      <span
        className="rounded px-1 text-[8px] font-black leading-snug tracking-widest"
        style={{
          background: PALETTE.paper,
          color: PALETTE.outline,
          border: `1.5px solid ${PALETTE.outline}`,
        }}
      >
        YOU
      </span>
    )}
    {side === 'left' ? (
      <KenneyIcon src={fireUrl} size={13} color={PALETTE.onBright} />
    ) : (
      <KenneyIcon src={dropUrl} size={13} color={PALETTE.onBright} />
    )}
  </div>
);

type Duelist = { char: SpriteChar; pose: SpritePose };

/** The big top-of-field result board. The BIG word is the camp war from the
 *  viewer's point of view; the caption underneath is the personal duel, so
 *  the two results can never be confused with each other. */
const ResultBoard = ({
  text,
  fill,
  color,
  small,
  caption,
  icon,
  me,
  foe,
}: {
  text: string;
  fill: string;
  color: string;
  /** long labels (MUTUAL BLOODLETTING) get a smaller word size */
  small?: boolean | undefined;
  caption?: string | undefined;
  icon?: 'medal' | 'heart' | undefined;
  /** The two actual duelists — loser lies down, winner strikes a pose. */
  me?: Duelist | undefined;
  foe?: Duelist | undefined;
}) => (
  <div
    className="absolute left-1/2 top-[2.5%] flex -translate-x-1/2 -rotate-2 items-center gap-1.5 rounded-lg px-2.5 py-1 sm:gap-2 sm:px-3.5"
    style={{
      background: fill,
      color,
      border: `3px solid ${PALETTE.outline}`,
      boxShadow: `3px 3px 0 ${PALETTE.outline}`,
      zIndex: 3,
    }}
  >
    {me !== undefined && (
      <div className="h-8 w-8 shrink-0 sm:h-11 sm:w-11">
        <SpriteFigure char={me.char} pose={me.pose} facing={1} still />
      </div>
    )}
    <div className="flex flex-col items-center">
      <span
        className={`flex items-center gap-1.5 font-black tracking-wider whitespace-nowrap sm:gap-2 ${
          small ? 'text-base sm:text-xl' : 'text-lg sm:text-2xl'
        }`}
      >
        {icon === 'medal' && (
          <img src={medalUrl} alt="" aria-hidden style={{ height: '1.1em', width: 'auto' }} />
        )}
        {icon === 'heart' && (
          <KenneyIcon src={heartBrokenUrl} size={18} color={color} />
        )}
        {text}
      </span>
      {/* the caption is the disambiguator: the big word is the camp war,
          this line is only about the viewer's own duel */}
      {caption !== undefined && (
        <span className="-mt-0.5 text-[7px] font-black tracking-[0.18em] whitespace-nowrap sm:text-[9px]">
          {caption}
        </span>
      )}
    </div>
    {foe !== undefined && (
      <div className="h-8 w-8 shrink-0 sm:h-11 sm:w-11">
        <SpriteFigure char={foe.char} pose={foe.pose} facing={-1} still />
      </div>
    )}
  </div>
);

/** The viewer's personal-duel pose, shared by the badged field figure and
 *  the fight-card sticker so they can never disagree. */
const personalPose = (
  personal: 'YOU' | 'ENEMY' | 'DRAW' | null,
  citizen: boolean
): SpritePose | null => {
  if (personal === 'YOU') return 'victory';
  if (personal === 'ENEMY') return 'defeat';
  if (personal === 'DRAW') return citizen ? 'guard' : 'stagger';
  return null;
};

export const AftermathScene = ({ winnerCamp, personal, myCamp, enemyIsBot, nameA, nameB, height = 150 }: AftermathSceneProps) => {
  const aWon = winnerCamp === 'A';
  const bWon = winnerCamp === 'B';
  const tie = winnerCamp === null;

  // The personal-duel fight card: the viewer's fighter vs whoever held the
  // enemy slot (opposing champion, or the Wildling when it was a bot).
  const meChar: SpriteChar | null = myCamp === 'A' ? 'ember-b' : myCamp === 'B' ? 'tide-b' : null;
  const foeChar: SpriteChar | null =
    enemyIsBot === true ? 'wildling' : myCamp === 'A' ? 'tide' : myCamp === 'B' ? 'ember' : null;
  const mePose = personalPose(personal, true);
  const foePose = personalPose(personal, false);
  const duelists: { me?: Duelist; foe?: Duelist } =
    meChar === null || foeChar === null || mePose === null || foePose === null
      ? {}
      : { me: { char: meChar, pose: mePose }, foe: { char: foeChar, pose: foePose } };

  /** Poses for a camp's two supporting citizens, varied by the war result. */
  const citizenPoses = (won: boolean): [SpritePose, SpritePose] =>
    won ? ['flex', 'trick'] : ['defeat', 'guard'];

  // The big banner tells the WHOLE story from the viewer's point of view:
  // camp war outcome first, and when the two layers disagree (you won your
  // duel on a losing camp) the banner says so instead of shouting VICTORY.
  const campWon = myCamp != null && !tie && myCamp === (aWon ? 'A' : 'B');
  const campLost = myCamp != null && !tie && !campWon;
  const banner: { text: string; fill: string; color: string; small?: boolean; icon?: 'medal' | 'heart' } =
    tie
      ? { text: 'MUTUAL BLOODLETTING', fill: PALETTE.paper, color: PALETTE.outline, small: true }
      : campWon && personal === 'YOU'
        ? { text: 'VICTORY!', fill: campGradient(myCamp), color: PALETTE.onBright, icon: 'medal' }
        : campWon
          ? { text: 'THE CAMP HOLDS', fill: campGradient(myCamp), color: PALETTE.onBright, icon: 'medal', small: true }
          : campLost && personal === 'YOU'
            ? { text: 'YOU SURVIVED', fill: PALETTE.gold, color: PALETTE.onBright, icon: 'medal' }
            : campLost
              ? { text: 'DEFEAT', fill: '#8A1A3A', color: PALETTE.paper, icon: 'heart' }
              : aWon
                ? { text: (nameA ?? 'EMBER').toUpperCase(), fill: campGradient('A'), color: PALETTE.onBright, small: true, icon: 'medal' }
                : { text: (nameB ?? 'TIDE').toUpperCase(), fill: campGradient('B'), color: PALETTE.onBright, small: true, icon: 'medal' };

  // The caption disambiguates the two layers: the big word is the camp war,
  // this line is only about the viewer's own duel — except in the split
  // verdict (camp fell, you stood) where the caption carries the story.
  const caption =
    campLost && personal === 'YOU'
      ? 'YOUR CAMP FELL — BUT YOU’RE STILL STANDING'
      : personal === 'YOU'
        ? 'YOUR DUEL: YOU WON'
        : personal === 'ENEMY'
          ? 'YOUR DUEL: YOU LOST'
          : personal === 'DRAW'
            ? 'YOUR DUEL: DRAW'
            : myCamp === null
              ? 'YOU DIDN’T VOTE — SPECTATING'
              : undefined;

  const half = (camp: CampId, side: 'left' | 'right') => {
    const won = camp === 'A' ? aWon : bWon;
    const mine = myCamp === camp;
    const champion: SpriteChar = camp === 'A' ? 'ember' : 'tide';
    const rival: SpriteChar = camp === 'A' ? 'ember-b' : 'tide-b';
    const sidekick: SpriteChar = camp === 'A' ? 'ember-c' : 'tide-c';
    const facing: 1 | -1 = side === 'left' ? 1 : -1;
    const [poseRival, poseSidekick] = citizenPoses(won);
    const myPose = mine ? mePose : null;
    // Figures are absolutely placed by width (percent of the half-panel's
    // width), innermost first. Offsets are cumulative widths + small gaps,
    // so the lineup can never grow past the panel edge: the crack between
    // the halves stays clear no matter how wide the scene gets.
    type FigureSpec = {
      key: string;
      width: string;
      offset: string;
      char: SpriteChar;
      pose: SpritePose;
      bobDelay?: string | undefined;
      badge?: boolean | undefined;
      z?: number | undefined;
    };
    const youFigure: FigureSpec | null =
      mine && myPose !== null
        ? { key: 'you', width: '28%', offset: '47%', char: meChar ?? champion, pose: myPose, badge: true, z: 4 }
        : null;
    const championFigure: FigureSpec = { key: 'c', width: '46%', offset: '0%', char: champion, pose: won ? 'victory' : 'defeat', z: 3 };
    const rivalFigure: FigureSpec = { key: 'r', width: '26%', offset: '74%', char: rival, pose: poseRival, bobDelay: '0.6s' };
    const sidekickFigure: FigureSpec = { key: 's', width: '26%', offset: '47%', char: sidekick, pose: poseSidekick, bobDelay: '1.4s' };
    // Innermost (champion) first; the middle slot swaps between the viewer
    // and a sidekick so "your" figure always gets the ground slot.
    const specs: FigureSpec[] = mine
      ? [championFigure, ...(youFigure === null ? [] : [youFigure]), rivalFigure]
      : [championFigure, sidekickFigure, rivalFigure];
    // Back row: the camp's crowd citizens (roster slots 3–5), smaller and
    // set higher up the slope so the field reads as a rallying camp, not a
    // lonely trio. Losing crowds guard; winning crowds strike poses.
    const crowd = CAMP_ROSTER[camp];
    const crowdPoses: readonly SpritePose[] = won
      ? ['flex', 'victory', 'trick']
      : ['guard', 'defeat', 'guard'];
    const crowdOffsets = ['34%', '58%', '82%'];
    const crowdFigures: ReactNode[] = crowdPoses.map((pose, i) => (
      <div
        key={`crowd-${String(i)}`}
        className="absolute"
        style={{
          [side === 'left' ? 'right' : 'left']: crowdOffsets[i],
          bottom: '15%',
          width: '19%',
          zIndex: 1,
        } as CSSProperties}
      >
        <Figure
          width="100%"
          char={rosterAt(crowd, 3 + i)}
          pose={pose}
          facing={facing}
          bobDelay={`${0.3 + i * 0.8}s`}
          z={1}
        />
      </div>
    ));
    const lineup: ReactNode[] = [...crowdFigures, ...specs.map((spec) => (
      <div
        key={spec.key}
        className="absolute bottom-0"
        style={{ [side === 'left' ? 'right' : 'left']: spec.offset, width: spec.width } as CSSProperties}
      >
        <Figure
          width="100%"
          char={spec.char}
          pose={spec.pose}
          facing={facing}
          bobDelay={spec.bobDelay}
          badge={spec.badge}
          z={spec.z}
        />
      </div>
    ))];
    return (
      <div
        className="absolute bottom-[7%]"
        style={{
          [side]: '2%',
          // 44% per half leaves the middle 12% of the scene as midfield:
          // the crack stays visible and the innermost figures of the two
          // halves can never touch, whatever the scene's aspect ratio.
          width: '44%',
          height: '62%',
        } as CSSProperties}
      >
        {lineup}
      </div>
    );
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height }} aria-hidden>
      {/* night sky: deep indigo gradient, fixed stars, a high moon */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, #2C2160 0%, #1E1745 48%, #171132 100%)' }}
      />
      <StarsArt />
      <MesasArt />
      <div
        className="absolute rounded-full"
        style={{
          right: '7%',
          top: '8%',
          height: '16%',
          aspectRatio: '1',
          background: 'radial-gradient(circle at 42% 38%, #FFFDF4 0%, #F7F2E7 55%, #E3DCCB 100%)',
          boxShadow: '0 0 40px 14px rgba(247, 242, 231, 0.16)',
        }}
      />

      {/* the ground: night-desert sand, camp-tinted on each half */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: '38%',
          background: 'linear-gradient(180deg, #63506B 0%, #443860 40%, #1E1740 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: '38%',
          background: `linear-gradient(90deg, ${CAMP_COLORS.A.deep} 0%, transparent 44%, transparent 56%, ${CAMP_COLORS.B.deep} 100%)`,
          opacity: 0.35,
        }}
      />
      {/* horizon ink line */}
      <div
        className="absolute inset-x-0"
        style={{ bottom: '38%', height: '2px', background: PALETTE.outline, opacity: 0.55 }}
      />
      <DesertProps />

      {/* the crack: the camp line, drawn in ink down the middle of the ground */}
      <svg
        viewBox="0 0 40 100"
        preserveAspectRatio="none"
        className="absolute bottom-0"
        style={{ left: '50%', height: '38%', width: '22px', transform: 'translateX(-50%)' }}
        aria-hidden
      >
        <path
          d="M 20 0 L 14 24 L 26 48 L 16 74 L 24 100"
          fill="none"
          stroke={PALETTE.outline}
          strokeWidth="2.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* the two halves of the field */}
      {half('A', 'left')}
      {half('B', 'right')}

      {/* territory labels — camp icon + color (names live in the legend),
          the viewer's half sticker-tagged */}
      <CampChip camp="A" side="left" mine={myCamp === 'A'} />
      <CampChip camp="B" side="right" mine={myCamp === 'B'} />

      {/* the result board: big word = the camp war (viewer's side),
          caption = the personal duel, fight card = the two duelists */}
      <ResultBoard
        text={banner.text}
        fill={banner.fill}
        color={banner.color}
        small={banner.small}
        icon={banner.icon}
        caption={caption}
        me={duelists.me}
        foe={duelists.foe}
      />
    </div>
  );
};