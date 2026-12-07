// One card in Balatro language: cream paper, fat ink outline, type-coloured
// cap band, big power orb, chunky name. Playable cards lift and tilt.

import type { CampId, Card, CardType } from '../../shared/game';
import { CAMP_COLORS, PALETTE, TYPE_COLORS, TYPE_LABEL } from '../lib/view';
import { KenneyIcon } from './KenneyIcon';
import swordUrl from '../assets/kenney/icons/sword.png';
import shieldUrl from '../assets/kenney/icons/shield.png';
import questionUrl from '../assets/kenney/icons/question.png';

/** Card-type sigils — Kenney white glyphs tinted through the mask. */
const TYPE_ICON: Record<CardType, string> = {
  STRIKE: swordUrl,
  GUARD: shieldUrl,
  TRICK: questionUrl,
};

type CardViewProps = {
  card: Card;
  camp: CampId | null;
  disabled?: boolean;
  onPlay?: (index: number) => void;
  index?: number;
};

export const CardView = ({ card, camp, disabled, onPlay, index }: CardViewProps) => {
  const type = TYPE_COLORS[card.type];
  const playable = onPlay !== undefined && !disabled && index !== undefined;
  const campColor = camp === null ? PALETTE.gold : CAMP_COLORS[camp].base;
  return (
    <button
      type="button"
      disabled={!playable}
      onClick={() => {
        if (playable && index !== undefined) {
          onPlay(index);
        }
      }}
      className={[
        'relative flex flex-col overflow-hidden rounded-2xl select-none text-left',
        'transition-transform duration-100',
        playable
          ? 'cursor-pointer hover:-translate-y-1.5 hover:-rotate-2 active:translate-y-0 active:rotate-0'
          : 'cursor-default opacity-70 saturate-50',
      ].join(' ')}
      style={{
        background: PALETTE.paper,
        border: `3px solid ${playable ? type.base : PALETTE.outline}`,
        boxShadow: `3px 4px 0 ${PALETTE.outline}`,
        width: 98,
      }}
    >
      {/* type cap band */}
      <span
        className="flex items-center justify-center gap-1 w-full py-1"
        style={{
          background: type.base,
          borderBottom: `3px solid ${PALETTE.outline}`,
          color: '#FFFFFF',
          fontSize: 10,
          fontWeight: 900,
          letterSpacing: '0.12em',
        }}
      >
        <KenneyIcon src={TYPE_ICON[card.type]} size={13} color="#FFFFFF" />
        {TYPE_LABEL[card.type]}
        {card.effect === undefined ? '' : ` · ${card.effect}`}
      </span>

      {/* big glyph on paper */}
      <span
        className="flex items-center justify-center pt-2 drop-shadow-[2px_2.5px_0_rgba(23,16,52,0.9)]"
        aria-hidden
      >
        <KenneyIcon src={TYPE_ICON[card.type]} size={34} color={type.deep} />
      </span>

      {/* name */}
      <span
        className="px-2 pt-1.5 w-full text-center font-black leading-tight"
        style={{ color: PALETTE.outline, fontSize: 12 }}
      >
        {card.name}
      </span>

      {/* flavor */}
      <span
        className="px-2 pb-2.5 pt-0.5 w-full text-center leading-tight line-clamp-2"
        style={{ color: '#6B6390', fontSize: 9, fontWeight: 700 }}
      >
        {card.flavor}
      </span>

      {/* power orb — bottom right, camp-coloured ring */}
      <span
        className="absolute bottom-1 right-1 flex items-center justify-center rounded-full font-black"
        style={{
          width: 26,
          height: 26,
          background: type.base,
          border: `3px solid ${campColor}`,
          color: '#FFFFFF',
          fontSize: 13,
        }}
      >
        {String(card.power)}
      </span>
    </button>
  );
};