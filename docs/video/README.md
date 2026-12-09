# Demo video

`SIDES-demo.mp4` — 41.7 s, 1920×1080, 30 fps, −13.7 LUFS. **Real footage**: captured as a 53 fps page screencast of a logged-in Reddit session (Playwright over CDP), not stills.

Driven by `capture.js`: a real browser opens the feed, the Dec 18 battle post,
the Dec 18 poll (full view = THE COUNT), and the Dec 16 aftermath, while
`Page.startScreencast` records every changed frame. Clips are cut onto the
Ava narration timeline (`narration/`), with SFX/music re-synthesised from the
app's own `src/client/lib/audio.ts` palette (`render-audio.js`). Captions
burned in; end card over indigo. Still-image fallback: `capture.js` replaces
Ken Burns stills (`stills/`, `synth.js` flow) if a browser can't be driven.

The in-app screens were captured against playtest v0.0.1.427 on
r/SIDESTest: the Dec 18 battle (Crunch Vanguard vs Sip Syndicate), the
Day-18 poll (JOINED, full view), the Count (×1/×0 ranks, 1–0 tally), the
battle day card (YOUR MOVE + SEASON WAR), and the Dec 16 aftermath
(VICTORY, your duel: you won).
