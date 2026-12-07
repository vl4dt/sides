import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PollView } from '../shared/game';
import { asPollPostData } from '../shared/postdata';
import { PollCard } from './components/PollCard';
import { Wordmark } from './components/Wordmark';
import { fetchState } from './lib/api';
import { onStateChanged } from './lib/sync';
import { useTallySfx } from './lib/sound';
import { loadCachedPollView, saveCachedPollView } from './lib/viewCache';
import { ARENA_BG, PALETTE, dateLabel } from './lib/view';

/** Inline poll view: shared bits from post data + one light state fetch. */
export const PollInline = () => {
  const postData = context.postData;
  // Seed from the per-day cache so a mount never flashes the un-voted state
  // while the first fetch is in flight.
  const [view, setView] = useState<PollView | null>(() => {
    const d = asPollPostData(postData);
    return d === null ? null : loadCachedPollView(d.date);
  });

  useEffect(() => {
    let alive = true;
    const d = asPollPostData(postData);
    const load = async () => {
      const res = await fetchState();
      if (alive && res.ok && res.view.kind === 'poll') {
        setView(res.view);
        if (d !== null) {
          saveCachedPollView(d.date, res.view);
        }
      }
    };
    void load();
    // Refresh when a sibling webview (e.g. the expanded view) mutates state…
    const unsub = onStateChanged(() => {
      void load();
    });
    // …and backstops: a slow poll plus a refresh whenever the card regains
    // visibility, so The Count or a vote never leaves this view stale.
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void load();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    const t = window.setInterval(() => {
      void load();
    }, 60_000);
    return () => {
      alive = false;
      unsub();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
      window.clearInterval(t);
    };
  }, [postData]);

  const data = asPollPostData(postData);
  useTallySfx(view?.tallyA ?? null, view?.tallyB ?? null);
  if (data === null) {
    return null;
  }
  const effective = view ?? {
    kind: 'poll' as const,
    phase: data.phase,
    myVote: null,
    closesAt: data.closesAt,
    tallyA: data.tallyA ?? null,
    tallyB: data.tallyB ?? null,
    switches: data.switches ?? null,
  };

  // The inline webview is a fixed-height canvas (512px on desktop), so the
  // card flex-fills it: header pinned top, content centered, CTA pinned bottom.
  return (
    <div
      className="flex h-full w-full flex-col justify-between rounded-2xl p-4"
      style={{
        background: ARENA_BG,
        border: `2px solid ${PALETTE.outline}`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      <div className="flex items-center justify-between">
        <Wordmark height={21} />
        <span
          className="text-[11px] font-black tracking-[0.25em]"
          style={{ color: PALETTE.paperDim, textShadow: `2px 2px 0 ${PALETTE.outline}` }}
        >
          {dateLabel(data.date)}
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-3 py-2">
        <p
          className="text-2xl font-black leading-snug text-center"
          style={{ color: PALETTE.paper, textShadow: `2px 3px 0 ${PALETTE.outline}` }}
        >
          {data.question}
        </p>
        <p
          className="text-center text-sm font-bold tracking-wide"
          style={{ color: PALETTE.muted }}
        >
          Pick a side — when The Count strikes, your camp duels at dawn.
        </p>
        <PollCard
          view={effective}
          optA={data.optA}
          optB={data.optB}
          nameA={data.nameA}
          nameB={data.nameB}
          sceneHeight={128}
          onVoted={(v) => {
            setView(v);
            saveCachedPollView(data.date, v);
          }}
        />
      </div>
      <button
        type="button"
        className="self-stretch flex flex-col items-center rounded-2xl px-4 py-2.5 cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        style={{
          background: PALETTE.gold,
          color: PALETTE.onBright,
          border: `3px solid ${PALETTE.outline}`,
          boxShadow: `3px 4px 0 ${PALETTE.outline}`,
        }}
        onClick={(e) => {
          void requestExpandedMode(e.nativeEvent, 'pollExpanded');
        }}
      >
        <span className="text-sm font-black tracking-widest">OPEN FULL VIEW ▲</span>
        <span className="text-[10px] font-bold tracking-wide opacity-80">
          vote, tally, and tomorrow's war
        </span>
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PollInline />
  </StrictMode>
);