import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { BattlePostData, LogEntry } from '../shared/game';
import { asBattlePostData } from '../shared/postdata';
import { WarMeter } from './components/WarMeter';
import { KenneyIcon } from './components/KenneyIcon';
import fireUrl from './assets/kenney/icons/fire.png';
import dropUrl from './assets/kenney/icons/drop.png';
import awardUrl from './assets/kenney/icons/award.png';
import swordUrl from './assets/kenney/icons/sword.png';
import flagSquareUrl from './assets/kenney/icons/flag-square.png';
import handUrl from './assets/kenney/icons/hand.png';
import { ArenaScene } from './components/scene/ArenaScene';
import { AftermathScene } from './components/scene/AftermathScene';
import { fetchState } from './lib/api';
import { useCardReaction } from './lib/reaction';
import { onStateChanged } from './lib/sync';
import { ARENA_BG, CAMP_COLORS, PALETTE, dateLabel } from './lib/view';

/** Inline battle view: shared war state + a light per-user fetch for the turn badge. */
export const BattleInline = () => {
  const postData = asBattlePostData(context.postData);
  const [myTurn, setMyTurn] = useState(false);
  const [myCamp, setMyCamp] = useState<'A' | 'B' | null>(null);
  const [enemyIsBot, setEnemyIsBot] = useState(true);
  const [trophies, setTrophies] = useState(0);
  const [streak, setStreak] = useState(0);
  const [winner, setWinner] = useState<'YOU' | 'ENEMY' | 'DRAW' | null>(null);
  /** The live view can be RESOLVED before the post's embedded data is
   *  refreshed (lazy settlement), so trust it once it says so. */
  const [settledLive, setSettledLive] = useState(false);
  const [log, setLog] = useState<LogEntry[] | null>(null);
  const reaction = useCardReaction(log);

  useEffect(() => {
    if (postData === null) {
      return;
    }
    let alive = true;
    const load = async () => {
      const res = await fetchState();
      if (alive && res.ok && res.view.kind === 'battle') {
        setMyTurn(res.view.turn === 'YOU');
        setMyCamp(res.view.myCamp);
        setEnemyIsBot(res.view.enemyIsBot);
        setTrophies(res.view.trophies);
        setStreak(res.view.streak);
        setWinner(res.view.winner);
        setLog(res.view.log);
        if (res.view.phase === 'RESOLVED') {
          setSettledLive(true);
        }
      }
    };
    void load();
    const unsub = onStateChanged(() => {
      void load();
    });
    const t = window.setInterval(() => {
      void load();
    }, 60_000);
    return () => {
      alive = false;
      unsub();
      window.clearInterval(t);
    };
  }, [postData]);

  if (postData === null) {
    return null;
  }
  const data: BattlePostData = postData;
  const resolved = data.phase === 'RESOLVED' || settledLive;

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden rounded-2xl"
      style={{
        background: ARENA_BG,
        border: `2px solid ${PALETTE.outline}`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      {/* hero: the battleground fills whatever vertical space the card has */}
      <div className="relative flex-1 min-h-[140px]">
        {resolved ? (
          <AftermathScene winnerCamp={data.majority ?? null} personal={winner} myCamp={myCamp} enemyIsBot={enemyIsBot} nameA={data.nameA} nameB={data.nameB} height="100%" />
        ) : (
          <ArenaScene
            myCamp={myCamp}
            enemyIsBot={enemyIsBot}
            yourTurn={myTurn}
            height="100%"
            leftPose={reaction.leftPose}
            rightPose={reaction.rightPose}
          />
        )}
        {/* header strip over the scene */}
        <div
          className="absolute inset-x-0 top-0 flex items-center justify-between px-3 py-1.5"
          style={{ background: 'linear-gradient(180deg, rgba(10,7,22,0.75) 0%, rgba(10,7,22,0) 100%)' }}
        >
          <span
            className="text-[11px] font-black tracking-[0.25em]"
            style={{ color: PALETTE.gold, textShadow: `2px 2px 0 ${PALETTE.outline}` }}
          >
            S I D E S · {dateLabel(data.date)}
          </span>
          {myTurn && !resolved && (
            <span
              className="juice-bounce rounded-xl px-2.5 py-1 text-[11px] font-black tracking-widest"
              style={{
                color: PALETTE.onBright,
                background: PALETTE.gold,
                border: `2px solid ${PALETTE.outline}`,
                boxShadow: `2px 2px 0 ${PALETTE.outline}`,
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <KenneyIcon src={swordUrl} size={12} color={PALETTE.onBright} />
                YOUR MOVE
              </span>
            </span>
          )}
          {resolved && (
            <span
              className="rounded-xl px-2.5 py-1 text-[11px] font-black tracking-widest"
              style={{ color: PALETTE.paper, background: `${PALETTE.outline}CC` }}
            >
              RESOLVED
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 px-4 pt-2">
        <p className="text-center text-base font-black" style={{ color: PALETTE.paper }}>
          <span
            style={
              myCamp === 'A'
                ? { color: CAMP_COLORS.A.bright, textShadow: `2px 2px 0 ${PALETTE.outline}` }
                : undefined
            }
          >
            <span className="inline-flex items-center gap-1 align-middle">
              <KenneyIcon src={fireUrl} size={14} color={CAMP_COLORS.A.bright} />
              {data.nameA}
            </span>{' '}
          </span>{' '}
          <span className="font-black" style={{ color: PALETTE.gold, textShadow: `2px 2px 0 ${PALETTE.outline}` }}>
            VS
          </span>{' '}
          <span
            style={
              myCamp === 'B'
                ? { color: CAMP_COLORS.B.bright, textShadow: `2px 2px 0 ${PALETTE.outline}` }
                : undefined
            }
          >
            {data.nameB}
            <span className="inline-flex items-center align-middle ml-1">
              <KenneyIcon src={dropUrl} size={14} color={CAMP_COLORS.B.bright} />
            </span>{' '}
          </span>{' '}
          <span className="text-[11px] font-bold" style={{ color: PALETTE.muted }}>
            {String(data.sizeA)} v {String(data.sizeB)}
          </span>
        </p>
        {myCamp !== null && (
          <p
            className="-mt-1 flex items-center justify-center gap-1.5 text-center text-[11px] font-black tracking-wide"
            style={{ color: CAMP_COLORS[myCamp].bright }}
          >
            <KenneyIcon src={handUrl} size={12} color={CAMP_COLORS[myCamp].bright} />
            you voted for {myCamp === 'A' ? data.nameA : data.nameB}
          </p>
        )}
        <WarMeter warA={data.warA} warB={data.warB} nameA={data.nameA} nameB={data.nameB} />
        {data.majority !== undefined && (
          <p
            className="text-center text-[11px] font-black tracking-wide"
            style={{
              color: data.majority === 'A' ? CAMP_COLORS.A.bright : CAMP_COLORS.B.bright,
            }}
          >
            <span className="inline-flex items-center gap-1.5 justify-center">
              <KenneyIcon
                src={flagSquareUrl}
                size={12}
                color={data.majority === 'A' ? CAMP_COLORS.A.bright : CAMP_COLORS.B.bright}
              />
              majority won the vote — {data.majority === 'A' ? data.nameA : data.nameB} rallied +1
              war &amp; drew boons
            </span>
          </p>
        )}
        <p className="flex items-center justify-center gap-1.5 text-center text-xs font-black tracking-wide" style={{ color: PALETTE.paperDim }}>
          <KenneyIcon src={awardUrl} size={13} color={PALETTE.gold} />
          <span style={{ color: PALETTE.gold }}>{String(trophies)}</span> ·
          <KenneyIcon src={fireUrl} size={13} color={PALETTE.gold} /> streak{' '}
          <span style={{ color: PALETTE.gold }}>{String(streak)}</span> ·{' '}
          {resolved ? 'day settled' : 'duels 09:00–21:00 UTC'}
        </p>
      </div>

      <button
        type="button"
        className="mx-4 mb-3 flex flex-col items-center rounded-2xl px-4 py-2.5 cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        style={{
          background: resolved ? PALETTE.panel : PALETTE.gold,
          color: resolved ? PALETTE.paper : PALETTE.onBright,
          border: `3px solid ${PALETTE.outline}`,
          boxShadow: `3px 4px 0 ${PALETTE.outline}`,
        }}
        onClick={(e) => {
          void requestExpandedMode(e.nativeEvent, 'battleExpanded');
        }}
      >
        <span className="inline-flex items-center gap-2 text-sm font-black tracking-widest">
          {resolved ? (
            'SEE THE RESULTS ▲'
          ) : (
            <>
              <KenneyIcon src={swordUrl} size={14} color={PALETTE.onBright} />
              TO THE DUEL
              <KenneyIcon src={swordUrl} size={14} color={PALETTE.onBright} />
            </>
          )}
        </span>
        {!resolved && (
          <span className="text-[10px] font-bold tracking-wide opacity-80">
            {myTurn ? 'your move — the arena awaits' : 'enter the arena'}
          </span>
        )}
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BattleInline />
  </StrictMode>
);