import './index.css';

import { context, exitExpandedMode, navigateTo, showToast } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { BattleView } from '../shared/game';
import { BattleBoard } from './components/BattleBoard';
import { ChallengeBoard } from './components/ChallengeBoard';
import { KenneyIcon } from './components/KenneyIcon';
import { Wordmark } from './components/Wordmark';
import swordUrl from './assets/kenney/icons/sword.png';
import { fetchState, sendChallenge, sendChallengePlay } from './lib/api';
import { onStateChanged } from './lib/sync';
import { submitPlay } from './lib/play';
import { ARENA_BG, PALETTE, dateLabel } from './lib/view';

/** Expanded battle: the full board — hand, timer, log, results, challenges. */
export const BattleExpanded = () => {
  const [view, setView] = useState<BattleView | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const res = await fetchState();
      if (alive && res.ok && res.view.kind === 'battle') {
        setView(res.view);
      }
    };
    void load();
    const unsub = onStateChanged(() => {
      void load();
    });
    // Live-ish polling: the duel is async, so 5s keeps turns snappy.
    const t = window.setInterval(() => {
      void load();
    }, 5_000);
    return () => {
      alive = false;
      unsub();
      window.clearInterval(t);
    };
  }, []);

  if (view === null) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: ARENA_BG }}
      >
        <p
          className="juice-bounce text-base font-black"
          style={{ color: PALETTE.gold, textShadow: `2px 2px 0 ${PALETTE.outline}` }}
        >
          Loading the arena…
        </p>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 arena-scroll flex flex-col gap-3 p-4 overflow-y-auto overflow-x-hidden"
      style={{ background: ARENA_BG }}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Wordmark height={21} />
          <span
            className="text-[11px] font-black tracking-[0.25em]"
            style={{ color: PALETTE.paperDim, textShadow: `2px 2px 0 ${PALETTE.outline}` }}
          >
            {dateLabel(view.date)}
          </span>
        </span>
        <button
          type="button"
          className="rounded-2xl px-4 py-1.5 text-xs font-black tracking-widest cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          style={{
            background: PALETTE.panel,
            color: PALETTE.gold,
            border: `3px solid ${PALETTE.outline}`,
            boxShadow: `3px 4px 0 ${PALETTE.outline}`,
          }}
          onClick={(e) => {
            try {
              exitExpandedMode(e.nativeEvent);
            } catch {
              // Already inline — nothing to do.
            }
          }}
        >
          ▼ CLOSE
        </button>
      </div>
      <BattleBoard
        view={view}
        nameA={view.nameA}
        nameB={view.nameB}
        fill={view.challenge === null}
        onPlay={(i) => {
          void submitPlay(setView)(i);
        }}
      />

      {/* cross-camp challenge (v2.1): survivors fight humans, not bots */}
      {view.challenge === null && view.challengeTargets.length > 0 && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="self-center rounded-2xl px-4 py-2 text-sm font-black tracking-widest cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            style={{
              background: '#C06BFF',
              color: '#FFFFFF',
              border: `3px solid ${PALETTE.outline}`,
              boxShadow: `3px 4px 0 ${PALETTE.outline}`,
            }}
            onClick={() => {
              setPickerOpen(!pickerOpen);
            }}
          >
            <span className="inline-flex items-center gap-2">
              <KenneyIcon src={swordUrl} size={14} color="#FFFFFF" />
              CHALLENGE ANOTHER DUELLIST {pickerOpen ? '▲' : '▼'}
            </span>
          </button>
          {pickerOpen && (
            <div className="flex flex-col gap-2">
              <p className="text-center text-[11px] font-bold" style={{ color: PALETTE.muted }}>
                Pick an opposing-camp survivor. Winner&apos;s camp marches +2 war (+3 if outnumbered).
              </p>
              {view.challengeTargets.map((target) => (
                <button
                  key={target.userId}
                  type="button"
                  className="rounded-xl px-3 py-2.5 text-sm font-black tracking-wide cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                  style={{
                    background: PALETTE.paper,
                    color: PALETTE.outline,
                    border: `3px solid #C06BFF`,
                    boxShadow: `3px 3px 0 ${PALETTE.outline}`,
                  }}
                  onClick={() => {
                    void (async () => {
                      const res = await sendChallenge(target.userId);
                      if (res.ok) {
                        setView(res.view);
                        setPickerOpen(false);
                        showToast(`Challenge issued to ${target.name}!`);
                      } else {
                        showToast(res.message);
                      }
                    })();
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <KenneyIcon src={swordUrl} size={14} color="#C06BFF" />
                    {target.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {view.challenge !== null && (
        <ChallengeBoard
          view={view.challenge}
          onPlay={(i) => {
            void (async () => {
              const res = await sendChallengePlay(view.challenge?.id ?? '', i);
              if (res.ok) {
                setView(res.view);
                const winner = res.view.challenge?.winner;
                if (winner === 'YOU') {
                  showToast('Challenge won — your camp marches!');
                } else if (winner === 'ENEMY') {
                  showToast('Challenge lost…');
                }
              } else {
                showToast(res.message);
              }
            })();
          }}
        />
      )}
      {view.phase === 'RESOLVED' && view.nextPollPostId !== null && (
        <button
          type="button"
          className="self-center rounded-2xl px-5 py-2.5 text-sm font-black tracking-widest cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          style={{
            background: PALETTE.gold,
            color: PALETTE.onBright,
            border: `3px solid ${PALETTE.outline}`,
            boxShadow: `3px 4px 0 ${PALETTE.outline}`,
          }}
          onClick={() => {
            navigateTo(
              `https://www.reddit.com/r/${context.subredditName ?? 'home'}/comments/${view.nextPollPostId ?? ''}`
            );
          }}
        >
          VOTE IN TODAY&apos;S POLL →
        </button>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BattleExpanded />
  </StrictMode>
);