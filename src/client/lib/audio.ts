// Atari 2600 (TIA) style chiptune synth.
//
// The TIA had a handful of voices: pulse/square channels with fixed duty
// cycles, a triangle-ish bass and a pseudo-random noise channel. We reproduce
// that character with square blips, triangle bass, generated white noise,
// fast exponential envelopes and short pitch slides. No reverb, no detune,
// no chorus — lo-fi and monophonic.
//
// Nothing is created at module load. The first play call after a user gesture
// builds the graph (masterGain -> musicGain/sfxGain) and reuses it. If the
// browser has no AudioContext (or construction throws), every entry point
// no-ops so the module stays import-safe in Node and inside the Reddit iframe.

/** Every sound effect the game can fire. */
export type SfxName =
  | 'tap'
  | 'vote'
  | 'strike'
  | 'guard'
  | 'trick'
  | 'victory'
  | 'defeat'
  | 'flip'
  | 'tick';

/** Enumerated for UI iteration; the palette below is exhaustive by type. */
export const SFX_NAMES: readonly SfxName[] = [
  'tap',
  'vote',
  'strike',
  'guard',
  'trick',
  'victory',
  'defeat',
  'flip',
  'tick',
];

/** Shared envelope fields: seconds and a linear peak 0..1. */
type Envelope = {
  /** Seconds after the effect starts. */
  at: number;
  /** Seconds the voice sounds. */
  duration: number;
  /** Peak gain before the exponential decay. */
  gain: number;
  /** Seconds to reach the peak (kept short for blips). */
  attack: number;
};

type ToneVoice = Envelope & {
  kind: 'pulse' | 'bass';
  /** Starting frequency in Hz. */
  from: number;
  /** Ending frequency in Hz (equal to `from` for a flat note). */
  to: number;
};

type NoiseVoice = Envelope & {
  kind: 'noise';
};

/** One oscillator/noise layer of a sound effect. */
export type SfxVoice = ToneVoice | NoiseVoice;

/** A named effect: a label plus its layered voices. */
export type SfxSpec = {
  label: string;
  voices: readonly SfxVoice[];
};

/** Concert pitch, used by every note table in this module. */
export const A4_MIDI = 69;
export const A4_HZ = 440;

/** Equal-tempered MIDI -> Hz. A4 (69) is 440 Hz; every octave doubles. */
export const midiToFreq = (midi: number): number =>
  A4_HZ * 2 ** ((midi - A4_MIDI) / 12);

const toneVoice = (
  kind: 'pulse' | 'bass',
  fromMidi: number,
  toMidi: number,
  at: number,
  duration: number,
  gain: number,
  attack: number
): SfxVoice => ({
  kind,
  from: midiToFreq(fromMidi),
  to: midiToFreq(toMidi),
  at,
  duration,
  gain,
  attack,
});

const noiseVoice = (
  at: number,
  duration: number,
  gain: number,
  attack: number
): SfxVoice => ({
  kind: 'noise',
  at,
  duration,
  gain,
  attack,
});

// The effect palette: coin-ish two-note votes, noisy downward strikes, a low
// guard thud, rising trick arpeggios, and short minor/major stings.
export const SFX_SPECS: Record<SfxName, SfxSpec> = {
  tap: {
    label: 'UI blip',
    voices: [toneVoice('pulse', 81, 81, 0, 0.06, 0.12, 0.002)],
  },
  vote: {
    label: 'Coin two-note up',
    voices: [
      toneVoice('pulse', 83, 83, 0, 0.07, 0.14, 0.002),
      toneVoice('pulse', 88, 88, 0.075, 0.14, 0.14, 0.002),
    ],
  },
  strike: {
    label: 'Noise burst + downward slide',
    voices: [
      noiseVoice(0, 0.16, 0.28, 0.001),
      toneVoice('pulse', 69, 38, 0.01, 0.2, 0.14, 0.002),
    ],
  },
  guard: {
    label: 'Low square thud',
    voices: [toneVoice('pulse', 40, 36, 0, 0.18, 0.2, 0.002)],
  },
  trick: {
    label: 'Quick rising arpeggio',
    voices: [
      toneVoice('pulse', 72, 72, 0, 0.05, 0.12, 0.002),
      toneVoice('pulse', 76, 76, 0.045, 0.05, 0.12, 0.002),
      toneVoice('pulse', 79, 79, 0.09, 0.05, 0.12, 0.002),
      toneVoice('pulse', 84, 84, 0.135, 0.05, 0.12, 0.002),
    ],
  },
  victory: {
    label: 'Major chiptune fanfare',
    voices: [
      toneVoice('pulse', 72, 72, 0, 0.12, 0.14, 0.002),
      toneVoice('pulse', 76, 76, 0.1, 0.12, 0.14, 0.002),
      toneVoice('pulse', 79, 79, 0.2, 0.12, 0.14, 0.002),
      toneVoice('pulse', 84, 84, 0.3, 0.4, 0.14, 0.002),
      toneVoice('bass', 48, 48, 0.3, 0.4, 0.12, 0.002),
    ],
  },
  defeat: {
    label: 'Descending minor sting',
    voices: [
      toneVoice('pulse', 69, 69, 0, 0.18, 0.13, 0.002),
      toneVoice('pulse', 65, 65, 0.13, 0.18, 0.13, 0.002),
      toneVoice('pulse', 62, 62, 0.26, 0.18, 0.13, 0.002),
      toneVoice('pulse', 57, 57, 0.39, 0.4, 0.13, 0.002),
      toneVoice('bass', 45, 45, 0.39, 0.4, 0.11, 0.002),
    ],
  },
  flip: {
    label: 'Card flip tick',
    voices: [
      noiseVoice(0, 0.04, 0.12, 0.001),
      toneVoice('pulse', 91, 84, 0, 0.035, 0.08, 0.001),
    ],
  },
  tick: {
    label: 'War-meter blip',
    voices: [toneVoice('pulse', 96, 96, 0, 0.03, 0.07, 0.001)],
  },
};

/** One eighth-note slot of the background loop. */
export type MusicStep = {
  /** Bass MIDI note (triangle), or null for a rest. */
  bass: number | null;
  /** Lead MIDI note (square), or null for a rest. */
  lead: number | null;
};

export const MUSIC_BPM = 140;
export const MUSIC_STEPS_PER_BAR = 8;

// Driving eighth-note bass: root, root, fifth, root, root, root, fifth, octave.
const BASS_PATTERN: readonly number[] = [0, 0, 7, 0, 0, 0, 7, 12];

type MusicBar = {
  bassRoot: number;
  lead: readonly (number | null)[];
};

const bassNote = (root: number, step: number): number | null => {
  const offset = BASS_PATTERN[step];
  if (offset === undefined) {
    return null;
  }
  return root + offset;
};

// Eight bars in A minor (Am–F–C–G–Am–F–E–E), with a raised G# on the E
// turnaround for that classic harmonic-minor chiptune lift.
const MUSIC_BARS_DATA: readonly MusicBar[] = [
  { bassRoot: 45, lead: [69, 72, 76, 69, 72, 76, 71, 72] },
  { bassRoot: 41, lead: [65, 69, 72, 65, 69, 72, 76, 72] },
  { bassRoot: 48, lead: [72, 76, 79, 72, 76, 79, 71, 67] },
  { bassRoot: 43, lead: [67, 71, 74, 67, 71, 74, 77, 74] },
  { bassRoot: 45, lead: [69, 72, 76, 69, 72, 76, 71, 72] },
  { bassRoot: 41, lead: [65, 69, 72, 65, 69, 72, 76, 72] },
  { bassRoot: 40, lead: [64, 68, 71, 76, 71, 68, 64, 68] },
  { bassRoot: 40, lead: [76, 74, 71, 68, 64, 59, 56, 59] },
];

export const MUSIC_BARS = MUSIC_BARS_DATA.length;
export const MUSIC_STEPS = MUSIC_BARS * MUSIC_STEPS_PER_BAR;

/** The whole 8-bar loop, flattened into scheduler steps. */
export const MUSIC_LOOP: readonly MusicStep[] = MUSIC_BARS_DATA.flatMap((bar) =>
  bar.lead.map((lead, step) => ({
    bass: bassNote(bar.bassRoot, step),
    lead,
  }))
);

/** One eighth note at 140 BPM, in seconds. */
export const MUSIC_STEP_SECONDS = 60 / MUSIC_BPM / 2;
export const MUSIC_LOOP_SECONDS = MUSIC_STEPS * MUSIC_STEP_SECONDS;

// Mixer levels, tuned against real-world playback: SFX are the loudness
// reference (peaks ~0.25 through the chain); the music bus sits ~6 dB under
// them, the standard game-audio relationship, so the loop beds under the
// action instead of competing with it. Worst-case overlap (bass+lead+strike)
// stays below 1.0, so no limiter needed.
export const MASTER_LEVEL = 0.9;
export const MUSIC_LEVEL = 0.42;
export const SFX_LEVEL = 0.9;

const ENVELOPE_FLOOR = 0.0001;
const MIN_ATTACK_SECONDS = 0.001;
const STOP_TAIL_SECONDS = 0.02;
const SFX_START_DELAY_SECONDS = 0.005;
const NOISE_SECONDS = 1;
const MUSIC_ATTACK_SECONDS = 0.004;
const MUSIC_NOTE_GATE = 0.9;
const MUSIC_BASS_LEVEL = 0.45;
const MUSIC_LEAD_LEVEL = 0.3;
const MUSIC_LOOKAHEAD_SECONDS = 0.1;
const MUSIC_SCHEDULER_INTERVAL_MS = 25;
const MUSIC_START_DELAY_SECONDS = 0.05;

type AudioEngine = {
  context: AudioContext;
  masterGain: GainNode;
  musicGain: GainNode;
  sfxGain: GainNode;
  noiseBuffer: AudioBuffer;
};

type AudioContextFactory = new () => AudioContext;

// A tiny structural view over globalThis so the prefixed Safari constructor
// can be read without casts. Both properties are re-checked at runtime.
type AudioContextGlobal = {
  AudioContext?: AudioContextFactory;
  webkitAudioContext?: AudioContextFactory;
};

let engine: AudioEngine | null = null;
let muted = false;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let musicStep = 0;
let nextStepTime = 0;
const musicVoices = new Set<OscillatorNode>();

// Runtime feature detection without casts. The type guard only narrows a
// construct signature; the actual check is deliberately permissive.
const isAudioContextFactory = (value: unknown): value is AudioContextFactory =>
  typeof value === 'function';

const findAudioContextFactory = (): AudioContextFactory | null => {
  const globals: AudioContextGlobal = globalThis;
  const standard = globals.AudioContext;
  if (isAudioContextFactory(standard)) {
    return standard;
  }
  const webkit = globals.webkitAudioContext;
  if (isAudioContextFactory(webkit)) {
    return webkit;
  }
  return null;
};

const resumeContext = (context: AudioContext): void => {
  if (context.state === 'suspended') {
    void context.resume().catch(() => {
      // Autoplay policy can still reject; stay silent until the next gesture.
    });
  }
};

const applyEnvelope = (
  node: GainNode,
  start: number,
  attack: number,
  duration: number,
  peak: number
): void => {
  const safeAttack = Math.max(
    MIN_ATTACK_SECONDS,
    Math.min(attack, duration * 0.5)
  );
  node.gain.setValueAtTime(ENVELOPE_FLOOR, start);
  node.gain.exponentialRampToValueAtTime(
    Math.max(peak, ENVELOPE_FLOOR),
    start + safeAttack
  );
  node.gain.exponentialRampToValueAtTime(ENVELOPE_FLOOR, start + duration);
};

type ToneOptions = {
  wave: 'square' | 'triangle';
  from: number;
  to: number;
  start: number;
  duration: number;
  gain: number;
  attack: number;
};

const startTone = (
  audio: AudioEngine,
  destination: AudioNode,
  options: ToneOptions
): OscillatorNode => {
  const context = audio.context;
  const oscillator = context.createOscillator();
  oscillator.type = options.wave;
  oscillator.frequency.setValueAtTime(options.from, options.start);
  if (options.to !== options.from) {
    oscillator.frequency.exponentialRampToValueAtTime(
      options.to,
      options.start + options.duration
    );
  }
  const envelope = context.createGain();
  applyEnvelope(
    envelope,
    options.start,
    options.attack,
    options.duration,
    options.gain
  );
  oscillator.connect(envelope);
  envelope.connect(destination);
  oscillator.start(options.start);
  oscillator.stop(options.start + options.duration + STOP_TAIL_SECONDS);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
  return oscillator;
};

const startNoise = (
  audio: AudioEngine,
  start: number,
  duration: number,
  gain: number,
  attack: number
): void => {
  const context = audio.context;
  const source = context.createBufferSource();
  source.buffer = audio.noiseBuffer;
  source.loop = true;
  const envelope = context.createGain();
  applyEnvelope(envelope, start, attack, duration, gain);
  source.connect(envelope);
  envelope.connect(audio.sfxGain);
  source.start(start);
  source.stop(start + duration + STOP_TAIL_SECONDS);
  source.onended = () => {
    source.disconnect();
    envelope.disconnect();
  };
};

const createEngine = (factory: AudioContextFactory): AudioEngine | null => {
  let context: AudioContext | null = null;
  try {
    const created = new factory();
    context = created;
    const masterGain = created.createGain();
    const musicGain = created.createGain();
    const sfxGain = created.createGain();
    masterGain.gain.value = muted ? 0 : MASTER_LEVEL;
    musicGain.gain.value = MUSIC_LEVEL;
    sfxGain.gain.value = SFX_LEVEL;
    musicGain.connect(masterGain);
    sfxGain.connect(masterGain);
    masterGain.connect(created.destination);
    const frameCount = Math.max(
      1,
      Math.floor(created.sampleRate * NOISE_SECONDS)
    );
    const noiseBuffer = created.createBuffer(1, frameCount, created.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) {
      samples[i] = Math.random() * 2 - 1;
    }
    return { context: created, masterGain, musicGain, sfxGain, noiseBuffer };
  } catch {
    if (context !== null) {
      void context.close().catch(() => {
        // Nothing to recover; the silent fallback is the whole point.
      });
    }
    return null;
  }
};

const ensureEngine = (): AudioEngine | null => {
  if (engine !== null && engine.context.state === 'closed') {
    engine = null;
  }
  if (engine !== null) {
    resumeContext(engine.context);
    return engine;
  }
  const factory = findAudioContextFactory();
  if (factory === null) {
    return null;
  }
  const created = createEngine(factory);
  if (created === null) {
    return null;
  }
  engine = created;
  resumeContext(created.context);
  return created;
};

// One-shot gesture arming: creating the AudioContext inside a user gesture
// starts it in the running state, which sidesteps suspended-context resumption
// being refused inside cross-origin iframes without the `autoplay` feature
// policy (the Devvit webview's iframe ships without it).
let gesturePrimed = false;

const primeHandler = (): void => {
  gesturePrimed = true;
  ensureEngine();
  window.removeEventListener('pointerdown', primeHandler);
  window.removeEventListener('keydown', primeHandler);
  window.removeEventListener('touchstart', primeHandler);
};

/** Register the one-shot gesture listeners. Idempotent and Node-safe. */
export const primeAudioOnGesture = (): void => {
  if (typeof window === 'undefined' || gesturePrimed) {
    return;
  }
  window.addEventListener('pointerdown', primeHandler);
  window.addEventListener('keydown', primeHandler);
  window.addEventListener('touchstart', primeHandler);
};

/** Fire-and-forget sound effect. No-ops when Web Audio is unavailable. */
export const playSfx = (name: SfxName): void => {
  const audio = ensureEngine();
  if (audio === null) {
    return;
  }
  const spec = SFX_SPECS[name];
  const start = audio.context.currentTime + SFX_START_DELAY_SECONDS;
  for (const voice of spec.voices) {
    if (voice.kind === 'noise') {
      startNoise(
        audio,
        start + voice.at,
        voice.duration,
        voice.gain,
        voice.attack
      );
    } else {
      startTone(audio, audio.sfxGain, {
        wave: voice.kind === 'pulse' ? 'square' : 'triangle',
        from: voice.from,
        to: voice.to,
        start: start + voice.at,
        duration: voice.duration,
        gain: voice.gain,
        attack: voice.attack,
      });
    }
  }
};

const playMusicNote = (
  audio: AudioEngine,
  midi: number | null,
  wave: 'square' | 'triangle',
  level: number,
  start: number
): void => {
  if (midi === null) {
    return;
  }
  const oscillator = startTone(audio, audio.musicGain, {
    wave,
    from: midiToFreq(midi),
    to: midiToFreq(midi),
    start,
    duration: MUSIC_STEP_SECONDS * MUSIC_NOTE_GATE,
    gain: level,
    attack: MUSIC_ATTACK_SECONDS,
  });
  musicVoices.add(oscillator);
  oscillator.addEventListener('ended', () => {
    musicVoices.delete(oscillator);
  });
};

const scheduleMusicStep = (
  audio: AudioEngine,
  step: MusicStep,
  start: number
): void => {
  playMusicNote(audio, step.bass, 'triangle', MUSIC_BASS_LEVEL, start);
  playMusicNote(audio, step.lead, 'square', MUSIC_LEAD_LEVEL, start);
};

const scheduleDueMusic = (audio: AudioEngine): void => {
  while (
    nextStepTime <
    audio.context.currentTime + MUSIC_LOOKAHEAD_SECONDS
  ) {
    const step = MUSIC_LOOP[musicStep];
    if (step !== undefined) {
      scheduleMusicStep(audio, step, nextStepTime);
    }
    musicStep = (musicStep + 1) % MUSIC_LOOP.length;
    nextStepTime += MUSIC_STEP_SECONDS;
  }
};

/** Start the looping background track. First call also creates the graph. */
export const startMusic = (): void => {
  if (musicTimer !== null) {
    return;
  }
  const audio = ensureEngine();
  if (audio === null) {
    return;
  }
  musicStep = 0;
  nextStepTime = audio.context.currentTime + MUSIC_START_DELAY_SECONDS;
  musicTimer = setInterval(() => {
    if (audio.context.state === 'closed') {
      stopMusic();
      return;
    }
    scheduleDueMusic(audio);
  }, MUSIC_SCHEDULER_INTERVAL_MS);
  scheduleDueMusic(audio);
};

/** Stop the scheduler and cut any notes already queued in the lookahead. */
export const stopMusic = (): void => {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  for (const voice of musicVoices) {
    try {
      voice.stop();
    } catch {
      // Already ended; the onended handler cleaned it up.
    }
  }
  musicVoices.clear();
};

/** Mute everything through the master gain (does not tear down the graph). */
export const setMuted = (nextMuted: boolean): void => {
  muted = nextMuted;
  if (engine === null || engine.context.state === 'closed') {
    return;
  }
  engine.masterGain.gain.setValueAtTime(
    nextMuted ? 0 : MASTER_LEVEL,
    engine.context.currentTime
  );
};

export const isMuted = (): boolean => muted;
