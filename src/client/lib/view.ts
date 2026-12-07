// Client-side display helpers: the "Toy Arena" cartoon art direction.
//
// Art direction (Balatro-ish): chunky stickers, fat ink outlines, saturated
// flat colors, big bold type, solid offset drop shadows for depth. NO glows.
// Ember is a hot orange-red, Tide a bright sky-teal; cards are cream paper
// with colored caps; gold marks anything exciting.

import type { CampId, CardType } from '../../shared/game';
import swordIconUrl from '../assets/kenney/icons/sword.png';
import shieldIconUrl from '../assets/kenney/icons/shield.png';
import questionIconUrl from '../assets/kenney/icons/question.png';

/** Core surface palette. */
export const PALETTE = {
  /** Page base — deep indigo. */
  ink: '#241B4D',
  /** Raised panel (banners, HUD plates). */
  panel: '#35286B',
  /** Inset panel (log wells, darker areas). */
  panelDeep: '#2A1F57',
  /** Card paper — warm cream. */
  paper: '#F9F3E3',
  /** Secondary text on dark surfaces. */
  paperDim: '#D9D2F0',
  /** Muted text — lavender-grey, readable on indigo. */
  muted: '#B3AAD6',
  /** Excitement accent. */
  gold: '#FFC93D',
  /** Dark text on bright fills. */
  onBright: '#241B4D',
  /** The fat ink outline used on every sticker surface. */
  outline: '#171034',
} as const;

/** Camp sticker colors: base fill, bright cap, deep edge, soft halo. */
export const CAMP_COLORS: Record<CampId, { base: string; bright: string; deep: string; glow: string }> = {
  A: { base: '#FF6B35', bright: '#FFA05C', deep: '#C93A12', glow: 'rgba(255, 107, 53, 0.35)' },
  B: { base: '#12C2B0', bright: '#5CEAD9', deep: '#067A70', glow: 'rgba(18, 194, 176, 0.35)' },
};

/** Card type sticker colors: flame / steel / arcane caps. */
export const TYPE_COLORS: Record<CardType, { base: string; bright: string; deep: string; glow: string }> = {
  STRIKE: { base: '#FF5A5A', bright: '#FF8A7A', deep: '#B71F3A', glow: 'rgba(255, 90, 90, 0.35)' },
  GUARD: { base: '#4DA3FF', bright: '#8AC6FF', deep: '#1F5DB8', glow: 'rgba(77, 163, 255, 0.35)' },
  TRICK: { base: '#C06BFF', bright: '#DDA6FF', deep: '#7A2FB8', glow: 'rgba(192, 107, 255, 0.35)' },
};

/**
 * The arena backdrop: bright carnival sky — a warm wash upper-left, a cool
 * wash upper-right, over a rich indigo stage. Flat, punchy, no glows.
 */
export const ARENA_BG = [
  'radial-gradient(110% 80% at 10% -10%, rgba(255, 107, 53, 0.28) 0%, rgba(255, 107, 53, 0) 55%)',
  'radial-gradient(110% 80% at 90% -10%, rgba(18, 194, 176, 0.26) 0%, rgba(18, 194, 176, 0) 55%)',
  'linear-gradient(180deg, #312368 0%, #241B4D 100%)',
].join(', ');

export const CAMP_LABEL: Record<CampId, string> = {
  A: 'EMBER',
  B: 'TIDE',
};

/** Camp display color as a raw hex (for inline styles / SVG). */
export const CAMP_HEX: Record<CampId, string> = {
  A: CAMP_COLORS.A.base,
  B: CAMP_COLORS.B.base,
};

/** Camp sticker gradient (bright cap → base) — kept for scene tints. */
export const campGradient = (camp: CampId): string => {
  const c = CAMP_COLORS[camp];
  return `linear-gradient(180deg, ${c.bright} 0%, ${c.base} 60%, ${c.deep} 100%)`;
};

/** Card-type sigils — Kenney white glyphs, tinted through the mask. */
export const TYPE_ICON: Record<CardType, string> = {
  STRIKE: swordIconUrl,
  GUARD: shieldIconUrl,
  TRICK: questionIconUrl,
};

export const TYPE_LABEL: Record<CardType, string> = {
  STRIKE: 'STRIKE',
  GUARD: 'GUARD',
  TRICK: 'TRICK',
};

/** "DEC 13" — short display label for a YYYY-MM-DD date key. */
export const dateLabel = (key: string): string => {
  const parsed = new Date(`${key}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return key;
  }
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${months[parsed.getUTCMonth()]} ${String(parsed.getUTCDate())}`;
};

/** "1h 12m" / "4m 30s" — compact remaining-time text. */
export const fmtRemaining = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${String(h)}h ${String(m)}m`;
  }
  if (m > 0) {
    return `${String(m)}m ${String(s)}s`;
  }
  return `${String(s)}s`;
};