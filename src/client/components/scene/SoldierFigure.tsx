// Code-drawn rank-and-file soldiers (SVG groups) for the army muster and
// battlefield aftermath scenes — placeholder art for the hand-drawn swap.
// Smaller and rounder than the champion knights in DuelistFigure: plumed
// helm, kit-toned torso, spear and shield. Flat fills, no glows, same
// palette discipline as the rest of the Toy Arena.

type SoldierColors = {
  /** Camp base — torso / plume. */
  tint: string;
  /** Camp deep — shield, belt, shadowed kit. */
  deep: string;
};

const STEEL = '#C9D2E8';
const DARK = '#2A2344';
const DARKER = '#221C3A';

/**
 * A standing foot soldier, facing right. Drawn in a 60x100 box with the
 * feet at y=97; callers place it with a transform. `spearUp` raises the
 * spear in triumph (victory side); lowered means at-parade.
 */
export const StandingSoldier = ({
  tint,
  deep,
  spearUp = false,
}: SoldierColors & { spearUp?: boolean | undefined }) => (
  <g>
    {/* spear — angled toward the enemy, head up */}
    <g transform={spearUp ? undefined : 'rotate(18 44 60)'}>
      <rect x="46" y="18" width="3.5" height="52" rx="1.75" fill="#8A6B3F" />
      <path d="M 47.75 6 L 53 20 L 42.5 20 Z" fill={STEEL} />
    </g>
    {/* back leg / front leg */}
    <rect x="22" y="76" width="8" height="21" rx="3.5" fill={DARK} />
    <rect x="33" y="76" width="8" height="21" rx="3.5" fill={DARKER} />
    {/* torso */}
    <path d="M 20 50 Q 31 42 42 50 L 40 80 Q 31 85 22 80 Z" fill={tint} />
    <path d="M 20 50 Q 31 42 42 50 L 41 60 Q 31 65 21 60 Z" fill="#FFFFFF" opacity="0.14" />
    {/* belt */}
    <rect x="21" y="72" width="20" height="4.5" rx="2" fill={deep} />
    {/* shield on the far arm */}
    <circle cx="17" cy="62" r="9" fill={deep} />
    <circle cx="17" cy="62" r="4" fill={tint} opacity="0.85" />
    {/* helm */}
    <circle cx="31" cy="34" r="11" fill={STEEL} />
    <rect x="24" y="31" width="14" height="4.5" rx="2.25" fill={DARK} />
    {/* plume */}
    <path d="M 31 23 Q 38 12 45 15 Q 40 19 36 26 Z" fill={tint} />
  </g>
);

/**
 * A fallen foot soldier, lying on their back with the head to the LEFT.
 * Drawn in a 110x44 box, body along the ground line at y≈40. Kit is
 * muted toward `deep` so the field reads as lost without losing camp
 * identity. A dropped spear and shield litter the dirt beside them.
 */
export const FallenSoldier = ({ tint, deep }: SoldierColors) => (
  <g>
    {/* dropped spear stuck in the dirt ahead */}
    <g transform="rotate(24 92 34)">
      <rect x="90" y="14" width="3" height="26" rx="1.5" fill="#8A6B3F" />
      <path d="M 91.5 6 L 95.5 16 L 87.5 16 Z" fill={STEEL} opacity="0.9" />
    </g>
    {/* dropped shield */}
    <circle cx="66" cy="38" r="6.5" fill={deep} opacity="0.9" />
    {/* legs — kicked up in defeat */}
    <rect
      x="58"
      y="26"
      width="20"
      height="7"
      rx="3.5"
      fill={DARK}
      transform="rotate(-24 60 30)"
    />
    <rect
      x="58"
      y="32"
      width="18"
      height="7"
      rx="3.5"
      fill={DARKER}
      transform="rotate(-10 60 35)"
    />
    {/* torso, flat on the ground */}
    <path d="M 22 28 Q 30 22 44 26 L 62 30 Q 64 36 60 39 L 26 39 Q 20 34 22 28 Z" fill={deep} />
    <path d="M 24 29 Q 32 25 44 28 L 44 32 Q 32 34 24 32 Z" fill={tint} opacity="0.5" />
    {/* arm dangling toward the dirt */}
    <rect x="30" y="36" width="14" height="5" rx="2.5" fill={DARK} transform="rotate(14 32 38)" />
    {/* helm, askew */}
    <g transform="rotate(-14 14 32)">
      <circle cx="14" cy="32" r="9" fill={STEEL} />
      <rect x="8" y="30" width="12" height="4" rx="2" fill={DARK} />
    </g>
    {/* plume, limp */}
    <path d="M 12 24 Q 6 16 0 18 Q 5 21 8 26 Z" fill={tint} opacity="0.8" />
    {/* little dizzy stars */}
    <g fill="#FFC93D">
      <circle cx="24" cy="16" r="2">
        <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1.8s" repeatCount="indefinite" />
      </circle>
      <circle cx="32" cy="10" r="1.5">
        <animate attributeName="opacity" values="0.2;0.9;0.2" dur="2.2s" repeatCount="indefinite" />
      </circle>
    </g>
  </g>
);