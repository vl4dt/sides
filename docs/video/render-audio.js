const fs = require('fs');
const SR = 44100;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const wav = (s) => {
  const n = s.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(s[i] * 32767))), 44 + i * 2);
  return b;
};
const tone = (buf, midi, at, dur, gain, wave = 'square', toMidi = midi) => {
  const start = Math.floor(at * SR), len = Math.floor(dur * SR);
  const f0 = hz(midi), f1 = hz(toMidi);
  let phase = 0;
  for (let i = 0; i < len && start + i < buf.length; i++) {
    const t = i / SR;
    const f = f0 * Math.pow(f1 / f0, t / dur);
    phase += (2 * Math.PI * f) / SR;
    let v = wave === 'square' ? (Math.sin(phase) > 0 ? 1 : -1) : (2 / Math.PI) * Math.asin(Math.sin(phase));
    const env = Math.exp(-t * 9) * Math.min(1, t / 0.002);
    buf[start + i] += v * env * gain;
  }
};
const noise = (buf, at, dur, gain) => {
  const start = Math.floor(at * SR), len = Math.floor(dur * SR);
  for (let i = 0; i < len && start + i < buf.length; i++) {
    const t = i / SR;
    buf[start + i] += (Math.random() * 2 - 1) * Math.exp(-t * 18) * gain;
  }
};
const render = (dur, fn) => { const b = new Float64Array(Math.floor(dur * SR)); fn(b); return b; };
// SFX
fs.writeFileSync('sfx-vote.wav', wav(render(0.4, b => { tone(b, 83, 0, 0.07, 0.5); tone(b, 88, 0.075, 0.14, 0.5); })));
fs.writeFileSync('sfx-tick.wav', wav(render(0.2, b => { tone(b, 96, 0, 0.05, 0.45); })));
fs.writeFileSync('sfx-strike.wav', wav(render(0.5, b => { noise(b, 0, 0.16, 0.5); tone(b, 69, 0.01, 0.2, 0.4, 'square', 38); })));
fs.writeFileSync('sfx-victory.wav', wav(render(1.2, b => { tone(b, 72, 0, 0.12, 0.4); tone(b, 76, 0.1, 0.12, 0.4); tone(b, 79, 0.2, 0.12, 0.4); tone(b, 84, 0.3, 0.5, 0.4); tone(b, 48, 0.3, 0.5, 0.35, 'triangle'); })));
// Music loop: 8 bars Am-F-C-G-Am-F-E-E, 140bpm 8th notes
const BASS = [0, 0, 7, 0, 0, 0, 7, 12];
const BARS = [45, 41, 48, 43, 45, 41, 40, 40];
const LEAD = [[69,72,76,69,72,76,71,72],[65,69,72,65,69,72,76,72],[72,76,79,72,76,79,71,67],[67,71,74,67,71,74,77,74],[69,72,76,69,72,76,71,72],[65,69,72,65,69,72,76,72],[64,68,71,76,71,68,64,68],[76,74,71,68,64,59,56,59]];
const step = 60 / 140 / 2;
const loop = BARS.length * 8 * step;
fs.writeFileSync('music.wav', wav(render(loop, b => {
  BARS.forEach((root, bar) => {
    const at = bar * 8 * step;
    for (let i = 0; i < 8; i++) {
      const t = at + i * step;
      tone(b, root + BASS[i], t, step * 0.9, 0.30, 'triangle');
      tone(b, LEAD[bar][i], t, step * 0.85, 0.16);
    }
  });
})));
console.log('ok');
