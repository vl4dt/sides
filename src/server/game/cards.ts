// Card pool + seeded dealing. Hands are deterministic from the day seed,
// with a guaranteed opening hand containing at least one of each card type.

import type { Card, CardType } from '../../shared/game';
import type { Rng } from './rng.ts';

export const HAND_SIZE = 5;

export const CARD_TYPES: readonly CardType[] = ['STRIKE', 'GUARD', 'TRICK'];

export const CARD_POOL: readonly Card[] = [
  // ⚔ STRIKE — damage
  {
    poolId: 'strike-pebble',
    name: 'Pebble Flick',
    type: 'STRIKE',
    power: 1,
    flavor: 'Just a rock. Emotionally.',
  },
  {
    poolId: 'strike-paper',
    name: 'Paper Cut',
    type: 'STRIKE',
    power: 2,
    flavor: 'Technically self-harm.',
  },
  {
    poolId: 'strike-jab',
    name: 'Rusty Jab',
    type: 'STRIKE',
    power: 3,
    flavor: 'Tetanus not included.',
  },
  {
    poolId: 'strike-pan',
    name: 'Frying Pan Arc',
    type: 'STRIKE',
    power: 4,
    flavor: 'Dinner resolves the dispute.',
  },
  {
    poolId: 'strike-ember',
    name: 'Ember Lash',
    type: 'STRIKE',
    power: 5,
    flavor: 'Smells like campfire and regret.',
  },
  {
    poolId: 'strike-thorn',
    name: 'Thorn Cudgel',
    type: 'STRIKE',
    power: 6,
    flavor: 'Nobody knows where the thorns came from.',
  },
  {
    poolId: 'strike-tide',
    name: 'Tidebreaker',
    type: 'STRIKE',
    power: 7,
    flavor: 'The ocean does not negotiate.',
  },
  {
    poolId: 'strike-gavel',
    name: 'Gavel of Final Answers',
    type: 'STRIKE',
    power: 9,
    flavor: 'Case closed. Appeal denied.',
  },

  // 🛡 GUARD — block
  {
    poolId: 'guard-mantle',
    name: 'Cardboard Mantle',
    type: 'GUARD',
    power: 2,
    flavor: 'Recycled. Reliable.',
  },
  {
    poolId: 'guard-fold',
    name: 'Folded Arms',
    type: 'GUARD',
    power: 3,
    flavor: 'The universal no.',
  },
  {
    poolId: 'guard-wrap',
    name: 'Bubble Wrap Armor',
    type: 'GUARD',
    power: 4,
    flavor: 'Every pop is a small victory.',
  },
  {
    poolId: 'guard-door',
    name: 'Car Door Shield',
    type: 'GUARD',
    power: 5,
    flavor: 'Heavy. Effective. Slightly dented.',
  },
  {
    poolId: 'guard-snacks',
    name: 'Last Line of Snacks',
    type: 'GUARD',
    power: 6,
    flavor: 'They will not pass the crumbs.',
  },
  {
    poolId: 'guard-wall',
    name: 'Hedge Wall',
    type: 'GUARD',
    power: 7,
    flavor: 'Grows back by Tuesday.',
  },
  {
    poolId: 'guard-turtle',
    name: 'Turtle Calcification',
    type: 'GUARD',
    power: 8,
    flavor: 'Becoming the shell is a lifestyle.',
  },
  {
    poolId: 'guard-bulwark',
    name: 'Bulwark Protocol',
    type: 'GUARD',
    power: 9,
    flavor: 'Approved by no one in particular.',
  },

  // 🎭 TRICK — 1 damage + an effect
  {
    poolId: 'trick-silver',
    name: 'Silver Tongue',
    type: 'TRICK',
    power: 4,
    effect: 'DRAIN',
    flavor: 'Flattery is a form of siphoning.',
  },
  {
    poolId: 'trick-straw',
    name: 'Siphon Straw',
    type: 'TRICK',
    power: 3,
    effect: 'DRAIN',
    flavor: 'Sips courage through a straw.',
  },
  {
    poolId: 'trick-etiquette',
    name: "Pickpocket's Etiquette",
    type: 'TRICK',
    power: 5,
    effect: 'DRAIN',
    flavor: 'Borrowed block, returned nowhere.',
  },
  {
    poolId: 'trick-bandaid',
    name: 'Band-Aid Brigade',
    type: 'TRICK',
    power: 5,
    effect: 'MEND',
    flavor: 'Colorful. Sticky. Effective.',
  },
  {
    poolId: 'trick-soup',
    name: 'Warm Soup',
    type: 'TRICK',
    power: 6,
    effect: 'MEND',
    flavor: "Grandma's battle strategy since forever.",
  },
  {
    poolId: 'trick-lefthook',
    name: 'Left Hook, Right Lie',
    type: 'TRICK',
    power: 4,
    effect: 'FEINT',
    flavor: 'The other left.',
  },
  {
    poolId: 'trick-feather',
    name: 'Feather Fan',
    type: 'TRICK',
    power: 2,
    effect: 'FEINT',
    flavor: 'A very dramatic flutter.',
  },
  {
    poolId: 'trick-yawn',
    name: 'Fake Yawn',
    type: 'TRICK',
    power: 3,
    effect: 'FEINT',
    flavor: 'Nobody suspects the tired.',
  },
  {
    poolId: 'trick-cookie',
    name: 'Decoy Cookie',
    type: 'TRICK',
    power: 1,
    effect: 'FEINT',
    flavor: 'Everyone goes for the cookie.',
  },
];

const poolByType = (type: CardType): Card[] =>
  CARD_POOL.filter((card) => card.type === type);

/** Heavy hitters reserved for the majority-camp boon. */
const HIGH_POWER: readonly Card[] = CARD_POOL.filter((card) => card.power >= 7);

const drawCard = (rng: Rng): Card => {
  const card = CARD_POOL[rng.int(CARD_POOL.length)];
  if (card === undefined) {
    throw new Error('drawCard: pool overflow');
  }
  return card;
};

/**
 * Deals the opening hand: 5 seeded draws, then a seeded fix-up guaranteeing
 * at least one STRIKE, one GUARD, and one TRICK. With `boon`, one further
 * seeded slot is guaranteed a heavy hitter (power ≥ 7) — the majority-camp
 * reward for winning the vote.
 */
export const dealOpeningHand = (rng: Rng, opts?: { boon?: boolean }): Card[] => {
  const hand: Card[] = [];
  for (let i = 0; i < HAND_SIZE; i += 1) {
    hand.push(drawCard(rng));
  }
  const repaired = repairHandTypes(hand, rng);
  if (opts?.boon !== true) {
    return repaired;
  }
  // Swap only a card whose type still has a spare copy (≥2 in hand), so the
  // one-of-each-type guarantee survives the heavy-hitter replacement.
  const candidates: number[] = [];
  for (let i = 0; i < repaired.length; i += 1) {
    const card = repaired[i];
    if (card === undefined) {
      continue;
    }
    const copies = repaired.filter((other) => other.type === card.type).length;
    if (copies >= 2) {
      candidates.push(i);
    }
  }
  if (candidates.length === 0) {
    throw new Error('dealOpeningHand: boon slot impossible');
  }
  const idx = candidates[rng.int(candidates.length)];
  const card = HIGH_POWER[rng.int(HIGH_POWER.length)];
  if (card === undefined || idx === undefined) {
    throw new Error('dealOpeningHand: boon pool overflow');
  }
  repaired[idx] = card;
  return repaired;
};

const repairHandTypes = (hand: Card[], rng: Rng): Card[] => {
  for (const type of CARD_TYPES) {
    if (hand.some((card) => card.type === type)) {
      continue;
    }
    // Replace a card whose type is over-represented (≥2 copies), so the
    // guarantee is met without ever dropping another required type.
    const candidates: number[] = [];
    for (let i = 0; i < hand.length; i += 1) {
      const card = hand[i];
      if (card === undefined || card.type === type) {
        continue;
      }
      const copies = hand.filter((other) => other.type === card.type).length;
      if (copies >= 2) {
        candidates.push(i);
      }
    }
    if (candidates.length === 0) {
      throw new Error('dealOpeningHand: repair impossible');
    }
    const idx = rng.pick(candidates);
    const replacement = poolByType(type)[rng.int(poolByType(type).length)];
    if (replacement === undefined) {
      throw new Error('dealOpeningHand: pool overflow');
    }
    hand[idx] = replacement;
  }
  return hand;
};

/** Refills a hand back to HAND_SIZE from the seeded infinite deck. */
export const refillHand = (hand: readonly Card[], rng: Rng): Card[] => {
  const out = hand.slice();
  while (out.length < HAND_SIZE) {
    out.push(drawCard(rng));
  }
  return out;
};