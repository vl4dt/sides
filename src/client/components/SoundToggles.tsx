// The soundscape toggles: tiny "SFX" / "MUS" sticker buttons to match the
// board. (Kenney's packs ship no speaker/note glyphs, so the toggles use
// chunky type instead of icons.) Both persist via useSoundPrefs.

import { PALETTE } from '../lib/view';
import type { SoundPrefs } from '../lib/sound';

const Toggle = ({
  active,
  glyph,
  label,
  onToggle,
}: {
  active: boolean;
  glyph: string;
  label: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    aria-label={label}
    title={label}
    className="rounded-lg px-1.5 py-0.5 text-[10px] font-black leading-none tracking-wide cursor-pointer transition-opacity"
    style={{
      background: active ? PALETTE.gold : PALETTE.panelDeep,
      color: active ? PALETTE.onBright : PALETTE.paperDim,
      border: `2px solid ${PALETTE.outline}`,
      opacity: active ? 1 : 0.55,
    }}
    onClick={onToggle}
  >
    {glyph}
  </button>
);

type SoundTogglesProps = {
  prefs: SoundPrefs;
  /** The music toggle shows wherever the loop can play: poll, count, battle. */
  showMusic?: boolean | undefined;
};

export const SoundToggles = ({ prefs, showMusic }: SoundTogglesProps) => (
  <div className="flex items-center gap-1">
    <Toggle
      active={prefs.sfxOn}
      glyph={prefs.sfxOn ? 'SFX' : 'SFX·'}
      label={prefs.sfxOn ? 'Mute sounds' : 'Unmute sounds'}
      onToggle={prefs.toggleSfx}
    />
    {showMusic === true && (
      <Toggle
        active={prefs.musicOn}
        glyph="MUS"
        label={prefs.musicOn ? 'Turn music off' : 'Turn music on'}
        onToggle={prefs.toggleMusic}
      />
    )}
  </div>
);