// Daily authored content (spec §11): absurd or probing, never trivia,
// never political, never about Reddit or the game itself. Rotates by day.

import type { DailyContent } from '../../shared/game';
import { MS_PER_DAY, dateKeyToMs } from './time.ts';

const ENTRIES: readonly Omit<DailyContent, 'date'>[] = [
  {
    question: 'Should birds be taxed for flying overhead?',
    optA: 'Yes — sky tax',
    optB: 'Absolutely not',
    nameA: 'The Feathered Taxmen',
    nameB: 'The Free-Flight Faction',
    arenaFlavor: 'The sky belongs to everyone. Apparently.',
  },
  {
    question: 'Cereal first, or milk first?',
    optA: 'Cereal first',
    optB: 'Milk first',
    nameA: 'The Crunch Vanguard',
    nameB: 'The Sip Syndicate',
    arenaFlavor: 'Bowls divide us.',
  },
  {
    question: 'Is a hot dog a sandwich?',
    optA: 'Yes',
    optB: 'No',
    nameA: 'The Open-Face Union',
    nameB: 'The Bread Purists',
    arenaFlavor: 'An old argument, freshly heated.',
  },
  {
    question: 'Should Mondays be abolished?',
    optA: 'Abolish',
    optB: 'Keep',
    nameA: 'The Monday Abolitionists',
    nameB: 'The Keepers of Monday',
    arenaFlavor: 'The work week takes its stand.',
  },
  {
    question: 'Is the glass half full or half empty?',
    optA: 'Half full',
    optB: 'Half empty',
    nameA: 'The Optimizers',
    nameB: 'The Realists',
    arenaFlavor: 'Same glass. Same water. Different souls.',
  },
  {
    question: 'Cats: landlords or roommates?',
    optA: 'Landlords',
    optB: 'Roommates',
    nameA: 'The Tenant Union',
    nameB: 'The Landlord League',
    arenaFlavor: 'The lease was never signed.',
  },
  {
    question: 'Should every meeting end with a compliment circle?',
    optA: 'Yes, forever',
    optB: 'No thanks',
    nameA: 'The Circle Completers',
    nameB: 'The Circle Breakers',
    arenaFlavor: 'Someone is definitely taking notes.',
  },
  {
    question: 'Are highway tunnels for cars, or for bats?',
    optA: 'Cars',
    optB: 'Bats',
    nameA: 'The Commuters',
    nameB: 'The Night Shift',
    arenaFlavor: 'Nobody knows. Everybody has an opinion.',
  },
  {
    question: 'Should pillows be required to work 9-to-5?',
    optA: 'Yes, dreams are a duty',
    optB: 'Never',
    nameA: 'The Working Pillows',
    nameB: 'The Pillow Party',
    arenaFlavor: 'Rest is a battleground.',
  },
  {
    question: 'Coffee: a beverage, or a personality?',
    optA: 'Beverage',
    optB: 'Personality',
    nameA: 'The Buzz Essentials',
    nameB: 'The Caffeinated Choir',
    arenaFlavor: 'The mug is mightier.',
  },
  {
    question: 'Should robots be allowed to daydream?',
    optA: 'Yes',
    optB: 'Only on breaks',
    nameA: 'The Dreamers',
    nameB: 'The Shift Supervisors',
    arenaFlavor: 'Electric sheep count too.',
  },
  {
    question: 'Is the moon actually a ceiling fan?',
    optA: 'Obviously',
    optB: 'Never',
    nameA: 'The Sky Tinkerers',
    nameB: 'The Gravity Guards',
    arenaFlavor: 'Look up. Decide.',
  },
  {
    question: 'Should socks-with-sandals be banned in national parks?',
    optA: 'Ban them',
    optB: 'Free the socks',
    nameA: 'The Sandal Freedom Front',
    nameB: 'The Trail Fashion Brigade',
    arenaFlavor: 'Comfort is a battlefield.',
  },
  {
    question: 'Should clouds have speed limits?',
    optA: 'Yes — 120 knots',
    optB: 'Clouds are lawless',
    nameA: 'The Sky Marshals',
    nameB: 'The Free Drifters',
    arenaFlavor: 'Weather waiting to happen.',
  },
];

const ROTATION_EPOCH = Date.UTC(2026, 0, 1);

/** Deterministic daily rotation; redis `content:{date}` can override any day. */
export const contentForDate = (date: string): DailyContent => {
  const dayIndex = Math.floor((dateKeyToMs(date) - ROTATION_EPOCH) / MS_PER_DAY);
  const idx = ((dayIndex % ENTRIES.length) + ENTRIES.length) % ENTRIES.length;
  const entry = ENTRIES[idx];
  if (entry === undefined) {
    throw new Error('content: rotation overflow');
  }
  return { ...entry, date };
};