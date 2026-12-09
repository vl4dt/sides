// The war meter: a chunky camp-share sticker bar with a fat ink outline,
// camp label chips, a WAR sword badge at the middle, and a slow sheen sweep.

import type { CSSProperties } from 'react';
import { CAMP_COLORS, PALETTE } from '../lib/view';
import { KenneyIcon } from './KenneyIcon';
import fireUrl from '../assets/kenney/icons/fire.png';
import dropUrl from '../assets/kenney/icons/drop.png';
import swordUrl from '../assets/kenney/icons/sword.png';

type WarMeterProps = {
  warA: number;
  warB: number;
  nameA?: string;
  nameB?: string;
  /** The viewer's camp — its label chip wears a gold YOU sticker so the
   *  legend doubles as the "where did I vote" marker. */
  myCamp?: 'A' | 'B' | null | undefined;
  compact?: boolean;
};

const chip = (bg: string): CSSProperties => ({
  background: bg,
  color: PALETTE.onBright,
  border: `2px solid ${PALETTE.outline}`,
  borderRadius: 8,
  padding: '1px 8px',
  boxShadow: `2px 2px 0 ${PALETTE.outline}`,
});

/** Tiny paper sticker tagging the viewer's own camp chip. */
const YOU_TAG = (
  <span
    className="rounded px-1 text-[8px] font-black leading-snug"
    style={{
      background: PALETTE.paper,
      color: PALETTE.outline,
      border: `1.5px solid ${PALETTE.outline}`,
    }}
  >
    YOU
  </span>
);

export const WarMeter = ({ warA, warB, nameA, nameB, myCamp, compact }: WarMeterProps) => {
  const total = warA + warB;
  const shareA = total === 0 ? 50 : Math.round((warA / total) * 100);
  const shareB = 100 - shareA;
  const a = CAMP_COLORS.A;
  const b = CAMP_COLORS.B;
  return (
    <div className="w-full">
      {!compact && (
        <div className="flex justify-between text-sm font-black tracking-wide mb-1.5">
          <span style={chip(a.base)} className="inline-flex items-center gap-1.5">
            {myCamp === 'A' && YOU_TAG}
            <KenneyIcon src={fireUrl} size={13} color={PALETTE.onBright} />
            {nameA ?? 'EMBER'} · {String(warA)}
          </span>
          <span style={chip(b.base)} className="inline-flex items-center gap-1.5">
            {myCamp === 'B' && YOU_TAG}
            <KenneyIcon src={dropUrl} size={13} color={PALETTE.onBright} />
            {nameB ?? 'TIDE'} · {String(warB)}
          </span>
        </div>
      )}
      <div className="relative w-full">
        <div
          className="w-full overflow-hidden flex"
          style={{
            height: compact ? 10 : 18,
            background: PALETTE.panelDeep,
            border: `3px solid ${PALETTE.outline}`,
            borderRadius: compact ? 8 : 11,
          }}
          role="img"
          aria-label={`War meter: ${nameA ?? 'Ember'} ${String(warA)}, ${nameB ?? 'Tide'} ${String(warB)}`}
        >
          <div
            className="sheen relative h-full transition-all duration-500 overflow-hidden"
            style={{ width: `${String(shareA)}%`, background: a.base }}
          />
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${String(shareB)}%`, background: b.base }}
          />
        </div>
        {/* centre badge — a gold sticker straddling the bar: "SEASON WAR"
            spells out both what the score is and that it's cumulative, so
            today's 1–0 vote never looks like it contradicts the meter */}
        {!compact && (
          <span
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full text-[9px] font-black tracking-wider whitespace-nowrap"
            style={{
              padding: '2px 9px',
              background: PALETTE.gold,
              color: PALETTE.onBright,
              border: `2px solid ${PALETTE.outline}`,
              boxShadow: `2px 2px 0 ${PALETTE.outline}`,
            }}
            title="Season war score — every day's vote and duels add points to your camp"
          >
            <KenneyIcon src={swordUrl} size={14} color={PALETTE.onBright} />
            SEASON WAR
          </span>
        )}
      </div>
    </div>
  );
};