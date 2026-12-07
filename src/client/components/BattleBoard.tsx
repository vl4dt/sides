// The battle board: HP/block, hand, turn state, log, and the resolved view.
// Shared by the inline and expanded battle entrypoints.
//
// Cartoon sticker styling: fat ink outlines, flat fills, solid offset
// shadows, big bold type. No glows anywhere.

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { BattleView } from '../../shared/game';
import { CAMP_HEX, CAMP_COLORS, PALETTE, TYPE_ICON, fmtRemaining } from '../lib/view';
import { voteCountLine } from '../lib/copy';
import { ArenaScene } from './scene/ArenaScene';
import { AftermathScene } from './scene/AftermathScene';
import { CardView } from './CardView';
import { KenneyIcon } from './KenneyIcon';
import { WarMeter } from './WarMeter';
import { SoundToggles } from './SoundToggles';
import fireUrl from '../assets/kenney/icons/fire.png';
import awardUrl from '../assets/kenney/icons/award.png';
import swordUrl from '../assets/kenney/icons/sword.png';
import shieldUrl from '../assets/kenney/icons/shield.png';
import skullUrl from '../assets/kenney/icons/skull.png';
import characterUrl from '../assets/kenney/icons/character.png';
import hourglassUrl from '../assets/kenney/icons/hourglass.png';
import handUrl from '../assets/kenney/icons/hand.png';
import starUrl from '../assets/kenney/ui/star.png';
import { useCardReaction } from '../lib/reaction';
import { useBattleMusic, useDuelSfx, useSoundPrefs } from '../lib/sound';

const PIP_MAX = 20;

const HpPips = ({ hp, block, tint }: { hp: number; block: number; tint: string }) => (
  <div className="flex items-center gap-1.5">
    <span className="font-black text-xl leading-none" style={{ color: tint }}>
      {String(Math.max(0, hp))}
    </span>
    <span className="text-[10px] font-black tracking-widest" style={{ color: PALETTE.muted }}>
      HP
    </span>
    {block > 0 && (
      <span
        className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-black"
        style={{
          background: '#4DA3FF',
          color: '#FFFFFF',
          border: `2px solid ${PALETTE.outline}`,
        }}
      >
        <KenneyIcon src={shieldUrl} size={11} color="#FFFFFF" />
        {String(block)}
      </span>
    )}
    <div
      className="h-3.5 rounded-lg overflow-hidden flex-1"
      style={{ background: PALETTE.panelDeep, minWidth: 40, border: `2px solid ${PALETTE.outline}` }}
    >
      <div
        className="h-full transition-all duration-300"
        style={{
          width: `${String(Math.min(100, (Math.max(0, hp) / PIP_MAX) * 100))}%`,
          background: tint,
        }}
      />
    </div>
  </div>
);

/** HUD plate: name sticker + chunky HP bar under a fighter. */
export const HudPanel = ({
  chip,
  chipBg,
  chipColor,
  name,
  tint,
  hp,
  block,
  highlight,
}: {
  chip: ReactNode;
  chipBg: string;
  chipColor: string;
  name: string;
  tint: string;
  hp: number;
  block: number;
  highlight: boolean;
}) => (
  <div
    className="flex-1 rounded-xl px-2.5 py-2 flex flex-col gap-1.5"
    style={{
      background: PALETTE.panelDeep,
      border: `3px solid ${highlight ? tint : PALETTE.outline}`,
      boxShadow: `3px 3px 0 ${PALETTE.outline}`,
    }}
  >
    <div className="flex items-center gap-1.5 min-w-0">
      <span
        className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[10px] font-black tracking-widest shrink-0"
        style={{
          background: chipBg,
          color: chipColor,
          border: `2px solid ${PALETTE.outline}`,
        }}
      >
        {chip}
      </span>
      <span className="truncate text-xs font-black" style={{ color: PALETTE.paper }}>
        {name}
      </span>
    </div>
    <HpPips hp={hp} block={block} tint={tint} />
  </div>
);

const LogTail = ({ view, compact }: { view: BattleView; compact?: boolean | undefined }) => {
  const [open, setOpen] = useState(false);
  const recent = open ? view.log : view.log.slice(-4);
  if (view.log.length === 0) {
    return null;
  }
  return (
    <div className="w-full">
      <button
        type="button"
        className="text-[11px] font-black tracking-widest cursor-pointer"
        style={{ color: PALETTE.muted }}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {open ? 'HIDE LOG ▲' : `BATTLE LOG (${String(view.log.length)}) ▼`}
      </button>
      <div
        className="log-scroll mt-1 rounded-xl p-2.5 flex flex-col gap-1.5 overflow-y-auto"
        style={{
          background: PALETTE.panelDeep,
          border: `2px solid ${PALETTE.outline}`,
          maxHeight: open ? (compact === true ? 110 : 220) : undefined,
        }}
      >
        {recent.map((entry) => (
          <p key={entry.n} className="text-xs leading-snug font-medium" style={{ color: PALETTE.paper }}>
            <span style={{ color: PALETTE.gold }} className="inline-flex items-center gap-1 font-black">
              {entry.actor === 'sys'
                ? '·'
                : entry.cardName === undefined
                  ? '·'
                  : (
                    <>
                      <KenneyIcon src={TYPE_ICON[entry.cardType ?? 'STRIKE']} size={12} color={PALETTE.gold} />
                      T{String(entry.n)}
                    </>
                  )}
            </span>{' '}
            {entry.text}
          </p>
        ))}
      </div>
    </div>
  );
};

type BattleBoardProps = {
  view: BattleView;
  nameA: string;
  nameB: string;
  onPlay?: (cardIndex: number) => void;
  /** Fit the viewport: the arena scene absorbs leftover height so the
   *  expanded webview never scrolls. Used by the expanded entrypoint. */
  fill?: boolean;
};

export const BattleBoard = ({ view, nameA, nameB, onPlay, fill }: BattleBoardProps) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(t);
  }, []);

  const myTint =
    view.myCamp === null ? PALETTE.gold : CAMP_HEX[view.myCamp];
  const enemyTint =
    view.myCamp === null
      ? PALETTE.muted
      : CAMP_HEX[view.myCamp === 'A' ? 'B' : 'A'];
  const yourTurn = view.turn === 'YOU';
  const remaining = view.turnDueAt === null ? null : view.turnDueAt - now;
  const reaction = useCardReaction(view.log, view.mySide, view.myCamp);
  // The day's actual vote count, shown as evidence under the aftermath scene
  // so the season war chips can never be mistaken for the tally.
  const countLine = voteCountLine({
    sizeA: view.sizeA,
    sizeB: view.sizeB,
    majority: view.majority,
    myCamp: view.myCamp,
    nameA: view.nameA,
    nameB: view.nameB,
  });
  const prefs = useSoundPrefs();
  useDuelSfx(view);
  useBattleMusic(prefs.musicOn, view.phase);

  const play = (index: number) => {
    if (onPlay === undefined) {
      return;
    }
    onPlay(index);
  };

  if (view.phase === 'EMPTY') {
    return (
      <div className="flex flex-col items-center gap-2 py-4">
        <p className="text-base font-black" style={{ color: PALETTE.gold }}>
          The dish is empty.
        </p>
        <p className="text-sm text-center font-medium" style={{ color: PALETTE.muted }}>
          No one voted today — no camps, no duels. The poll reopens tonight.
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        fill === true ? 'flex flex-col gap-3 w-full flex-1 min-h-0' : 'flex flex-col gap-3 w-full'
      }
    >
      {/* header row */}
      <div className="flex items-center justify-between">
        <span
          className="rounded-lg px-2 py-0.5 text-xs font-black tracking-widest"
          style={{
            background: myTint,
            color: PALETTE.onBright,
            border: `2px solid ${PALETTE.outline}`,
            boxShadow: `2px 2px 0 ${PALETTE.outline}`,
          }}
        >
          {view.myCamp === null ? (
            'SIDELINED'
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <KenneyIcon src={handUrl} size={12} color={PALETTE.onBright} />
              YOUR CAMP
            </span>
          )}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold" style={{ color: PALETTE.muted }}>
            {view.enemyName === null ? '' : `vs ${view.enemyName}`}
          </span>
          <SoundToggles prefs={prefs} showMusic />
        </div>
      </div>

      <WarMeter warA={view.warA} warB={view.warB} nameA={nameA} nameB={nameB} myCamp={view.myCamp} />

      {view.phase === 'BATTLE' && (
        <>
          {fill === true ? (
            <div className="flex-1 min-h-[110px]">
              <ArenaScene
                myCamp={view.myCamp}
                enemyIsBot={view.enemyIsBot}
                yourTurn={yourTurn}
                height="100%"
                leftPose={reaction.leftPose}
                rightPose={reaction.rightPose}
              />
            </div>
          ) : (
            <ArenaScene
              myCamp={view.myCamp}
              enemyIsBot={view.enemyIsBot}
              yourTurn={yourTurn}
              height={210}
              leftPose={reaction.leftPose}
              rightPose={reaction.rightPose}
            />
          )}
          <div className="flex items-stretch gap-2">
            <HudPanel
              chip={
                <>
                  <KenneyIcon src={starUrl} size={11} color={PALETTE.onBright} />
                  YOU
                </>
              }
              chipBg={myTint}
              chipColor={PALETTE.onBright}
              name={view.myCamp === null ? 'Sidelined' : (view.myCamp === 'A' ? nameA : nameB)}
              tint={myTint}
              hp={view.myHp}
              block={view.myBlock}
              highlight={true}
            />
            <span
              className="self-center text-lg font-black"
              style={{ color: PALETTE.gold, textShadow: `2px 2px 0 ${PALETTE.outline}` }}
            >
              VS
            </span>
            <HudPanel
              chip={
                view.enemyIsBot ? (
                  <>
                    <KenneyIcon src={skullUrl} size={11} color={enemyTint} />
                    WILDLING
                  </>
                ) : (
                  <>
                    <KenneyIcon src={characterUrl} size={11} color={enemyTint} />
                    HUMAN
                  </>
                )
              }
              chipBg={PALETTE.panel}
              chipColor={enemyTint}
              name={view.enemyName ?? 'A wild duellist'}
              tint={enemyTint}
              hp={view.enemyHp}
              block={view.enemyBlock}
              highlight={false}
            />
          </div>

          {/* turn state — a sticker banner */}
          <div
            className="flex items-center justify-center gap-2 rounded-xl py-2.5"
            style={
              yourTurn
                ? {
                    background: PALETTE.gold,
                    border: `3px solid ${PALETTE.outline}`,
                    boxShadow: `3px 3px 0 ${PALETTE.outline}`,
                  }
                : {
                    background: PALETTE.panelDeep,
                    border: `3px solid ${PALETTE.outline}`,
                  }
            }
          >
            {yourTurn ? (
              <>
                <span
                  className="juice-bounce inline-flex items-center gap-2 text-base font-black tracking-widest"
                  style={{ color: PALETTE.onBright }}
                >
                  <KenneyIcon src={swordUrl} size={15} color={PALETTE.onBright} />
                  YOUR TURN
                  <KenneyIcon src={swordUrl} size={15} color={PALETTE.onBright} />
                </span>
                {remaining !== null && (
                  <span
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-black"
                    style={{
                      background: PALETTE.onBright,
                      color: PALETTE.gold,
                    }}
                  >
                    <KenneyIcon src={hourglassUrl} size={11} color={PALETTE.gold} />
                    {fmtRemaining(remaining)}
                  </span>
                )}
              </>
            ) : (
              <span className="text-sm font-bold" style={{ color: PALETTE.muted }}>
                <span className="animate-pulse">{view.enemyName ?? 'Your foe'}</span> is thinking…
              </span>
            )}
          </div>

          {/* hand */}
          {view.hand.length > 0 && (
            <div className="flex justify-center gap-2 flex-wrap">
              {view.hand.map((card, i) => (
                <CardView
                  key={`${card.poolId}-${String(i)}`}
                  card={card}
                  camp={view.myCamp}
                  index={i}
                  disabled={!yourTurn}
                  onPlay={play}
                />
              ))}
            </div>
          )}
        </>
      )}

      {view.phase === 'RESOLVED' && (
        <div className="flex flex-col gap-2">
          <AftermathScene winnerCamp={view.majority} personal={view.winner} myCamp={view.myCamp} enemyIsBot={view.enemyIsBot} nameA={view.nameA} nameB={view.nameB} height={170} />
          {countLine !== null && (
            <p
              className="text-center text-[11px] font-black tracking-wide"
              style={{
                color: view.majority === 'A' ? CAMP_COLORS.A.bright : CAMP_COLORS.B.bright,
              }}
            >
              {countLine}
            </p>
          )}
          <div
            className="pop-in rounded-2xl px-3 py-3 text-center"
            style={{
              background: PALETTE.gold,
              border: `3px solid ${PALETTE.outline}`,
              boxShadow: `4px 4px 0 ${PALETTE.outline}`,
            }}
          >
            <p className="font-black tracking-widest text-base" style={{ color: PALETTE.onBright }}>
              — THE DAY IS RESOLVED —
            </p>
            <p className="inline-flex items-center justify-center gap-1.5 text-sm mt-1 font-black" style={{ color: PALETTE.onBright }}>
              <KenneyIcon src={awardUrl} size={14} color={PALETTE.onBright} />
              {String(view.trophies)} trophies ·
              <KenneyIcon src={fireUrl} size={14} color={PALETTE.onBright} />
              streak {String(view.streak)}
            </p>
            {view.lastSeasonWinner !== null && (
              <p className="text-xs mt-1 font-bold" style={{ color: '#5A4A10' }}>
                Last season: {view.lastSeasonWinner === 'A' ? nameA : nameB} held the week.
              </p>
            )}
          </div>
          {view.leaderboard !== null && view.leaderboard.length > 0 && (
            <div
              className="rounded-xl p-2.5"
              style={{ background: PALETTE.panelDeep, border: `2px solid ${PALETTE.outline}` }}
            >
              <p
                className="text-[11px] font-black tracking-widest mb-1"
                style={{ color: PALETTE.gold }}
              >
                TOP DUELLISTS
              </p>
              {view.leaderboard.slice(0, 5).map((row, i) => (
                <p key={row.name} className="flex items-center gap-1 text-xs font-bold" style={{ color: PALETTE.paper }}>
                  {String(i + 1)}. {row.name} — {String(row.trophies)}
                  <KenneyIcon src={awardUrl} size={12} color={PALETTE.gold} />
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      <LogTail view={view} compact={fill} />
    </div>
  );
};