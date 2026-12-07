// The soundscape toggles: a speaker (SFX mute) and a note (music loop),
// styled as tiny stickers to match the board. Both persist via useSoundPrefs.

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
    className="rounded-lg px-1.5 py-0.5 text-xs leading-none cursor-pointer transition-opacity"
    style={{
      background: active ? PALETTE.gold : PALETTE.panelDeep,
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
  /** The music toggle only makes sense where a battle loop can play. */
  showMusic?: boolean | undefined;
};

export const SoundToggles = ({ prefs, showMusic }: SoundTogglesProps) => (
  <div className="flex items-center gap-1">
    <Toggle
      active={prefs.sfxOn}
      glyph={prefs.sfxOn ? '🔊' : '🔇'}
      label={prefs.sfxOn ? 'Mute sounds' : 'Unmute sounds'}
      onToggle={prefs.toggleSfx}
    />
    {showMusic === true && (
      <Toggle
        active={prefs.musicOn}
        glyph="🎵"
        label={prefs.musicOn ? 'Turn music off' : 'Turn music on'}
        onToggle={prefs.toggleMusic}
      />
    )}
  </div>
);