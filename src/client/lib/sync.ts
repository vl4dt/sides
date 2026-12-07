// Cross-webview state sync. The inline and expanded views are separate
// iframes but share one origin (the app's *.devvit.net webview host), so a
// BroadcastChannel lets the view that made a change tell its siblings to
// refresh immediately instead of waiting for the next poll tick.

const CHANNEL = 'sides-sync';

/** Tell any sibling webviews that server state changed. Safe to call anywhere. */
export const notifyStateChanged = (): void => {
  try {
    const bc = new BroadcastChannel(CHANNEL);
    bc.postMessage({ type: 'refresh' });
    bc.close();
  } catch {
    // BroadcastChannel unavailable — interval polling covers staleness.
  }
};

/** Subscribe to state changes from sibling webviews. Returns an unsubscribe. */
export const onStateChanged = (cb: () => void): (() => void) => {
  let bc: BroadcastChannel | null = null;
  try {
    bc = new BroadcastChannel(CHANNEL);
    bc.onmessage = () => cb();
  } catch {
    bc = null;
  }
  return () => {
    try {
      bc?.close();
    } catch {
      // Already closed — nothing to do.
    }
  };
};