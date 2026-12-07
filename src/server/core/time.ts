// Time helpers. V1 runs on UTC (spec §3); the day key is the UTC calendar day.

export const MS_PER_DAY = 86_400_000;
const MS_PER_HOUR = 3_600_000;

export const dateKeyOf = (ms: number): string =>
  new Date(ms).toISOString().slice(0, 10);

export const dateKeyToMs = (key: string): number => {
  const parsed = new Date(`${key}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`time: invalid date key ${key}`);
  }
  return parsed.getTime();
};

export const addDays = (key: string, days: number): string =>
  dateKeyOf(dateKeyToMs(key) + days * MS_PER_DAY);

/** 09:00 UTC on the date key — The Count. */
export const countCloseMs = (key: string): number =>
  dateKeyToMs(key) + 9 * MS_PER_HOUR;

/** 21:00 UTC on the date key — The Resolve. */
export const battleEndMs = (key: string): number =>
  dateKeyToMs(key) + 21 * MS_PER_HOUR;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** "Dec 14" — short display label for a date key. */
export const monthDayLabel = (key: string): string => {
  const parsed = new Date(`${key}T00:00:00Z`);
  return `${MONTHS[parsed.getUTCMonth()]} ${String(parsed.getUTCDate())}`;
};