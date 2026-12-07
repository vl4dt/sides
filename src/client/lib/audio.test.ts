/// <reference types="node" />
// Unit tests for the TIA-style synth. Everything here runs in Node with no
// DOM: pure note/music tables are inspected directly, and the audio entry
// points are exercised to prove they no-op instead of throwing.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  A4_HZ,
  A4_MIDI,
  MASTER_LEVEL,
  MUSIC_BARS,
  MUSIC_BPM,
  MUSIC_LEVEL,
  MUSIC_LOOP,
  MUSIC_LOOP_SECONDS,
  MUSIC_STEP_SECONDS,
  MUSIC_STEPS,
  MUSIC_STEPS_PER_BAR,
  SFX_LEVEL,
  SFX_NAMES,
  SFX_SPECS,
  isMuted,
  midiToFreq,
  playSfx,
  setMuted,
  startMusic,
  stopMusic,
} from './audio.ts';

void test('equal-tempered frequencies: A4 = 440 and octaves double', () => {
  assert.equal(A4_MIDI, 69);
  assert.equal(A4_HZ, 440);
  assert.equal(midiToFreq(69), 440);
  assert.equal(midiToFreq(81), 880);
  assert.equal(midiToFreq(57), 220);
  assert.ok(Math.abs(midiToFreq(60) - 261.6255653) < 1e-6);
});

void test('SFX palette is exhaustive and every envelope param is positive', () => {
  assert.equal(SFX_NAMES.length, 9);
  assert.equal(new Set(SFX_NAMES).size, SFX_NAMES.length);
  assert.equal(Object.keys(SFX_SPECS).length, SFX_NAMES.length);

  for (const name of SFX_NAMES) {
    const spec = SFX_SPECS[name];
    assert.ok(spec.label.length > 0, `${name} needs a label`);
    assert.ok(spec.voices.length > 0, `${name} needs at least one voice`);

    for (const voice of spec.voices) {
      assert.ok(Number.isFinite(voice.at) && voice.at >= 0, `${name} at`);
      assert.ok(voice.duration > 0, `${name} duration`);
      assert.ok(voice.gain > 0 && voice.gain <= 1, `${name} gain`);
      assert.ok(
        voice.attack > 0 && voice.attack < voice.duration,
        `${name} attack`
      );
      assert.ok(
        voice.at + voice.duration <= 1.5,
        `${name} effect runs unexpectedly long`
      );

      if (voice.kind === 'noise') {
        continue;
      }
      assert.ok(Number.isFinite(voice.from) && voice.from > 0, `${name} from`);
      assert.ok(Number.isFinite(voice.to) && voice.to > 0, `${name} to`);
    }
  }
});

void test('SFX character: vote rises, strike slides down, victory is a fanfare', () => {
  const vote = SFX_SPECS.vote.voices;
  const voteLow = vote[0];
  const voteHigh = vote[1];
  assert.ok(voteLow !== undefined && voteHigh !== undefined);
  if (voteLow.kind !== 'pulse' || voteHigh.kind !== 'pulse') {
    assert.fail('vote should be pulse voices');
  }
  assert.ok(voteHigh.from > voteLow.from, 'vote should rise');

  const strike = SFX_SPECS.strike.voices;
  assert.ok(strike.some((voice) => voice.kind === 'noise'));
  const slide = strike.find((voice) => voice.kind === 'pulse');
  assert.ok(slide !== undefined);
  if (slide.kind !== 'pulse') {
    assert.fail('strike should include a downward pitch slide');
  }
  assert.ok(slide.to < slide.from, 'strike should slide down');

  assert.ok(SFX_SPECS.victory.voices.length >= 4);
});

void test('music loop is 8 bars of eighth notes at 140 BPM', () => {
  assert.equal(MUSIC_BPM, 140);
  assert.equal(MUSIC_BARS, 8);
  assert.equal(MUSIC_STEPS_PER_BAR, 8);
  assert.equal(MUSIC_STEPS, 64);
  assert.equal(MUSIC_LOOP.length, MUSIC_STEPS);
  assert.ok(Math.abs(MUSIC_STEP_SECONDS - 60 / 140 / 2) < 1e-12);
  assert.ok(
    Math.abs(MUSIC_LOOP_SECONDS - 64 * MUSIC_STEP_SECONDS) < 1e-9
  );
  assert.ok(MUSIC_LOOP_SECONDS > 13 && MUSIC_LOOP_SECONDS < 14);
});

void test('music loop notes are sane MIDI pitches in A minor', () => {
  let bassCount = 0;
  let leadCount = 0;

  for (const step of MUSIC_LOOP) {
    for (const note of [step.bass, step.lead]) {
      if (note === null) {
        continue;
      }
      assert.ok(Number.isInteger(note), 'notes are MIDI integers');
      assert.ok(note >= 36 && note <= 96, 'notes stay in range');
    }
    if (step.bass !== null) {
      bassCount += 1;
    }
    if (step.lead !== null) {
      leadCount += 1;
    }
  }

  assert.equal(bassCount, MUSIC_STEPS, 'bass drives every step');
  assert.ok(leadCount > 0, 'lead has notes');

  const first = MUSIC_LOOP[0];
  assert.ok(first !== undefined);
  assert.equal(first.bass, 45); // A2

  const pitchClasses = new Set(
    MUSIC_LOOP.flatMap((step) => [step.bass, step.lead])
      .filter((note): note is number => note !== null)
      .map((note) => note % 12)
  );
  // A minor home chord plus the F / C / G / E progression.
  for (const pitchClass of [9, 5, 0, 7, 4]) {
    assert.ok(pitchClasses.has(pitchClass), `missing pitch class ${pitchClass}`);
  }
});

void test('mixer keeps music quieter than SFX', () => {
  assert.equal(MASTER_LEVEL, 0.9);
  assert.ok(MUSIC_LEVEL > 0 && MUSIC_LEVEL < 1);
  assert.ok(SFX_LEVEL > MUSIC_LEVEL);
  assert.ok(SFX_LEVEL <= 1);
  // Music beds ~6 dB under the SFX reference, the standard game-audio
  // relationship: a continuous loop must not compete with moment-to-moment
  // action sounds.
  assert.ok(SFX_LEVEL / MUSIC_LEVEL >= 1.8);
});

void test('engine entry points no-op safely without a DOM', () => {
  setMuted(false);
  assert.equal(isMuted(), false);

  for (const name of SFX_NAMES) {
    assert.doesNotThrow(() => {
      playSfx(name);
    });
  }
  assert.doesNotThrow(() => {
    startMusic();
  });
  assert.doesNotThrow(() => {
    stopMusic();
  });

  assert.doesNotThrow(() => {
    setMuted(true);
  });
  assert.equal(isMuted(), true);
  assert.doesNotThrow(() => {
    setMuted(false);
  });
  assert.equal(isMuted(), false);
});
