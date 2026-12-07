// Last-known poll view, cached per day in localStorage. A freshly mounted
// webview (expanded view opened from the feed, inline card re-initialized)
// can render the current state — including your vote — instantly instead of
// flashing the pre-fetch fallback while /api/state round-trips. The fetch
// that follows corrects anything stale.

import type { PollView } from '../../shared/game';

const key = (date: string): string => `sides-poll-view-${date}`;

export const saveCachedPollView = (date: string, view: PollView): void => {
  try {
    localStorage.setItem(key(date), JSON.stringify(view));
  } catch {
    // Storage full/blocked — the fetch still corrects the view.
  }
};

export const loadCachedPollView = (date: string): PollView | null => {
  try {
    const raw = localStorage.getItem(key(date));
    if (raw === null) {
      return null;
    }
    const parsed = JSON.parse(raw) as PollView;
    return parsed.kind === 'poll' ? parsed : null;
  } catch {
    return null;
  }
};