import './index.css';

import { context, exitExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PollPostData, PollView } from '../shared/game';
import { asPollPostData } from '../shared/postdata';
import { PollCard } from './components/PollCard';
import { SoundToggles } from './components/SoundToggles';
import { fetchState } from './lib/api';
import { onStateChanged } from './lib/sync';
import { useSoundPrefs, useTallySfx } from './lib/sound';
import { ARENA_BG, PALETTE, dateLabel } from './lib/view';

/** Expanded poll: full question, vote, and the "how tomorrow works" teaser. */
export const PollExpanded = () => {
  const [data] = useState<PollPostData | null>(
    asPollPostData(context.postData)
  );
  const [view, setView] = useState<PollView | null>(null);
  const [vh, setVh] = useState(() => window.innerHeight);

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const res = await fetchState();
      if (alive && res.ok && res.view.kind === 'poll') {
        setView(res.view);
      }
    };
    void load();
    const unsub = onStateChanged(() => {
      void load();
    });
    const t = window.setInterval(() => {
      void load();
    }, 30_000);
    return () => {
      alive = false;
      unsub();
      window.clearInterval(t);
    };
  }, []);

  const prefs = useSoundPrefs();
  useTallySfx(view?.tallyA ?? null, view?.tallyB ?? null);

  if (data === null) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: ARENA_BG }}>
        <p style={{ color: PALETTE.muted }}>This is not a SIDES poll.</p>
      </div>
    );
  }

  const effective: PollView =
    view ??
    {
      kind: 'poll',
      phase: data.phase,
      myVote: null,
      closesAt: data.closesAt,
      tallyA: data.tallyA ?? null,
      tallyB: data.tallyB ?? null,
      switches: data.switches ?? null,
    };

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden"
      style={{ background: ARENA_BG }}
    >
      <div className="arena-scroll flex flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden p-4">
        <div className="flex items-start justify-between">
          <div className="flex flex-col items-center gap-1 self-center">
            <span
              className="text-sm font-black tracking-[0.35em]"
              style={{ color: PALETTE.gold, textShadow: `2px 2px 0 ${PALETTE.outline}` }}
            >
              S I D E S
            </span>
            <span className="text-[11px] font-bold" style={{ color: PALETTE.muted }}>
              daily poll · {dateLabel(data.date)}
            </span>
          </div>
          <SoundToggles prefs={prefs} />
        </div>
        <h1
          className="text-2xl font-black text-center leading-snug"
          style={{ color: PALETTE.paper, textShadow: `2px 3px 0 ${PALETTE.outline}` }}
        >
          {data.question}
        </h1>
        <PollCard
          view={effective}
          optA={data.optA}
          optB={data.optB}
          nameA={data.nameA}
          nameB={data.nameB}
          sceneHeight={vh < 640 ? 110 : 160}
        />
        <div
          className="rounded-2xl p-3 flex flex-col gap-2"
          style={{ background: PALETTE.panelDeep, border: `2px solid ${PALETTE.outline}` }}
        >
          <p
            className="text-[11px] font-black tracking-widest"
            style={{ color: PALETTE.gold }}
          >
            HOW TOMORROW WORKS
          </p>
          <ol className="flex flex-col gap-1.5 text-sm font-medium" style={{ color: PALETTE.paperDim }}>
            <li>1 · 09:00 UTC — The Count mints you into a camp.</li>
            <li>2 · You duel a random opponent, card by card, all day.</li>
            <li>3 · 21:00 UTC — wins move the war meter. Streaks burn bright.</li>
          </ol>
        </div>
      </div>
      {/* Pinned bar: CLOSE can never fall below the fold, how it used to. */}
      <div className="flex justify-center px-4 pb-4">
        <button
          type="button"
          className="rounded-2xl px-6 py-2.5 text-sm font-black tracking-widest cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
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
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PollExpanded />
  </StrictMode>
);