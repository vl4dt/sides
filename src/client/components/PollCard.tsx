// The poll UI: question, two chunky camp option buttons, countdown, count
// reveal. Shared by the inline and expanded poll entrypoints.

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { showToast } from '@devvit/web/client';
import type { CampId, PollView } from '../../shared/game';
import { sendVote } from '../lib/api';
import { playSfx } from '../lib/audio';
import { CAMP_COLORS, PALETTE, fmtRemaining } from '../lib/view';
import { ArmyScene } from './scene/ArmyScene';
import { KenneyIcon } from './KenneyIcon';
import flagUrl from '../assets/kenney/icons/flag-triangle.png';

type PollCardProps = {
  view: PollView;
  optA: string;
  optB: string;
  nameA: string;
  nameB: string;
  /** When set, renders the draft-day scene above the buttons at this height. */
  sceneHeight?: number;
  /** Called after a successful vote with the server's fresh view, so parents
   *  can sync immediately (and cache it for the next webview mount). */
  onVoted?: (view: PollView) => void;
};

const OptionButton = ({
  camp,
  label,
  campName,
  selected,
  disabled,
  onPick,
}: {
  camp: CampId;
  label: string;
  campName: string;
  selected: boolean;
  disabled: boolean;
  onPick: () => void;
}) => {
  const c = CAMP_COLORS[camp];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPick}
      onMouseEnter={() => {
        // desktop-only hover blip: a quiet tap as the pointer lands on a
        // selectable camp, so scanning the ballot feels alive. Never fires
        // on a locked ballot, and touch taps skip straight to the vote boop.
        if (!disabled && !selected) {
          playSfx('tap');
        }
      }}
      className={[
        'flex-1 rounded-2xl px-4 py-5 text-left transition-transform duration-100',
        disabled && !selected ? 'opacity-50 saturate-50 cursor-default' : 'cursor-pointer',
        selected
          ? 'scale-[1.03] -rotate-1'
          : 'hover:-translate-y-1 hover:rotate-1 active:translate-y-0',
      ].join(' ')}
      style={{
        background: selected ? c.base : PALETTE.paper,
        border: `3px solid ${selected ? PALETTE.outline : c.base}`,
        boxShadow: `3px 4px 0 ${PALETTE.outline}`,
        color: selected ? PALETTE.onBright : PALETTE.outline,
      }}
    >
      <span className="flex items-center gap-2 font-black text-lg leading-tight">
        <KenneyIcon
          src={flagUrl}
          size={17}
          color={selected ? PALETTE.onBright : c.deep}
          className="drop-shadow-[1.5px_1.5px_0_rgba(23,16,52,0.55)]"
        />
        {label}
      </span>
      <span
        className="block mt-1 text-[11px] font-black tracking-widest uppercase"
        style={{ color: selected ? PALETTE.onBright : '#6B6390' }}
      >
        {campName}
        {selected ? ' · JOINED' : ''}
      </span>
    </button>
  );
};

export const PollCard = ({
  view,
  optA,
  optB,
  nameA,
  nameB,
  sceneHeight,
  onVoted,
}: PollCardProps) => {
  const [vote, setVote] = useState<CampId | null>(view.myVote);
  const [now, setNow] = useState(() => Date.now());
  /** Timestamp of the last successful local vote — shields the optimistic
   *  highlight from being reverted by a stale in-flight refetch. */
  const justVotedAt = useRef(0);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  // Adopt the server's vote whenever a fresh view arrives (initial fetch
  // landing, refetch, or a sibling webview's sync ping). Without this the
  // highlight is frozen at whatever the pre-fetch fallback view said.
  useEffect(() => {
    if (Date.now() - justVotedAt.current < 5_000) {
      return;
    }
    setVote(view.myVote);
  }, [view.myVote]);

  const closed = now >= view.closesAt || view.phase === 'COUNT';
  const remaining = view.closesAt - now;

  const pick = async (camp: CampId) => {
    const res = await sendVote(camp);
    if (res.ok) {
      // Trust the server's post-write view for the highlight — it reflects
      // what is actually stored (last write wins), not just what was clicked.
      justVotedAt.current = Date.now();
      setVote(res.view.myVote);
      playSfx('vote');
      showToast(`You join ${camp === 'A' ? nameA : nameB}.`);
      onVoted?.(res.view);
    } else {
      showToast(res.message);
    }
  };

  const nameplate = (bg: string): CSSProperties => ({
    background: bg,
    color: '#FFFFFF',
    border: `2px solid ${PALETTE.outline}`,
    borderRadius: 8,
    padding: '2px 8px',
    fontSize: 11,
    fontWeight: 900,
    letterSpacing: '0.1em',
    // phone-width guard: long camp names truncate instead of colliding
    maxWidth: '46%',
    overflow: 'hidden',
  });

  return (
    <div className="flex flex-col gap-3 w-full">
      {sceneHeight !== undefined && (
        <div className="relative">
          <ArmyScene
            countA={view.tallyA}
            countB={view.tallyB}
            myCamp={vote}
            height={sceneHeight}
          />
          {/* camp nameplates over the scene */}
          <div className="absolute inset-x-0 bottom-1 flex justify-between px-2">
            <span
              style={{
                ...nameplate(CAMP_COLORS.A.base),
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <KenneyIcon src={flagUrl} size={11} color="#FFFFFF" />
              <span className="truncate min-w-0">{nameA}</span>
            </span>
            <span
              style={{
                ...nameplate(CAMP_COLORS.B.base),
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <KenneyIcon src={flagUrl} size={11} color="#FFFFFF" />
              <span className="truncate min-w-0">{nameB}</span>
            </span>
          </div>
        </div>
      )}
      {view.phase === 'COUNT' && (
        <div
          className="pop-in rounded-xl px-3 py-2 text-center font-black tracking-widest text-base"
          style={{
            background: PALETTE.gold,
            color: PALETTE.onBright,
            border: `3px solid ${PALETTE.outline}`,
            boxShadow: `3px 3px 0 ${PALETTE.outline}`,
          }}
        >
          — THE COUNT —
        </div>
      )}
      <div className="flex gap-2.5">
        <OptionButton
          camp="A"
          label={optA}
          campName={nameA}
          selected={vote === 'A'}
          disabled={closed}
          onPick={() => {
            void pick('A');
          }}
        />
        <OptionButton
          camp="B"
          label={optB}
          campName={nameB}
          selected={vote === 'B'}
          disabled={closed}
          onPick={() => {
            void pick('B');
          }}
        />
      </div>
      {view.phase === 'COUNT' ? (
        <div
          className="flex justify-center gap-4 text-base font-black"
          style={{ color: PALETTE.paper }}
        >
          <span style={{ color: CAMP_COLORS.A.bright }}>
            {nameA}: {String(view.tallyA ?? 0)}
          </span>
          <span style={{ color: CAMP_COLORS.B.bright }}>
            {nameB}: {String(view.tallyB ?? 0)}
          </span>
          {view.switches !== null && view.switches > 0 && (
            <span style={{ color: PALETTE.gold }}>↺ {String(view.switches)}</span>
          )}
        </div>
      ) : (
        <p className="text-center text-sm font-bold" style={{ color: PALETTE.muted }}>
          {vote !== null
            ? 'Vote locked. The Count strikes at 09:00 UTC.'
            : `Voting closes in ${fmtRemaining(remaining)} · tomorrow you duel`}
        </p>
      )}
    </div>
  );
};