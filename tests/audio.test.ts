import { describe, expect, it } from 'vitest';
import { analyzeFrames, detectOnsets, yin } from '../src/lib/pitch.ts';
import { midiToFreq, scoreTake, targetsFor } from '../src/lib/score.ts';
import { parseSargam } from '../src/lib/notation.ts';
import type { Piece } from '../src/lib/types.ts';

const SR = 44100;

/** Violin-like tone: strong upper harmonics. */
function tone(freq: number, secs: number, amp = 0.3) {
  const out = new Float32Array(Math.round(secs * SR));
  const ramp = Math.round(0.012 * SR);
  for (let i = 0; i < out.length; i++) {
    const env = Math.min(1, i / ramp, (out.length - i) / ramp);
    let v = 0;
    [1, 0.7, 0.55, 0.35, 0.2].forEach((a, h) => { v += a * Math.sin((2 * Math.PI * freq * (h + 1) * i) / SR); });
    out[i] = (v / 2.8) * amp * env;
  }
  return out;
}

const piece: Piece = {
  id: 't', title: 't', category: 'alankar', mode: 'sargam', week: 1, bpm: 60, bars: [4], startBeat: 0, tip: '', source: '',
  notes: parseSargam("S R G m P D N S'"),
};
const SA = 62;

function render(opts: { cents?: number[]; delay?: number; jitter?: number[]; skip?: number[]; octave?: number[] } = {}) {
  const targets = targetsFor(piece, { saMidi: SA, bpm: 60, a4: 440, just: false });
  const delay = opts.delay ?? 0.2;
  const buf = new Float32Array(Math.round((targets.length + delay + 1) * SR));
  targets.forEach((t, i) => {
    if (opts.skip?.includes(i)) return;
    const midi = t.midi! + (opts.cents?.[i] ?? 0) / 100 + (opts.octave?.includes(i) ? 12 : 0);
    const samples = tone(midiToFreq(midi), t.dur - 0.04);
    buf.set(samples, Math.round((t.start + delay + (opts.jitter?.[i] ?? 0)) * SR));
  });
  return { targets, buf };
}

const run = (opts: Parameters<typeof render>[0]) => {
  const { targets, buf } = render(opts);
  const frames = analyzeFrames(buf, SR);
  return scoreTake(targets, frames, { offsetRange: [-0.1, 0.7] });
};

describe('yin', () => {
  it.each([196, 220, 293.66, 440, 659.25, 987.77, 1318.5])('finds %d Hz within 3 cents', (f) => {
    const r = yin(tone(f, 0.2).subarray(2000, 2000 + 2048), SR);
    expect(Math.abs(1200 * Math.log2(r.freq / f))).toBeLessThan(3);
    expect(r.clarity).toBeGreaterThan(0.9);
  });
  it('reports silence and noise as unpitched', () => {
    expect(yin(new Float32Array(2048), SR).freq).toBe(0);
    let seed = 7;
    const noise = Float32Array.from({ length: 2048 }, () => { seed = (seed * 48271) % 2147483647; return (seed / 2147483647 - 0.5) * 0.4; });
    expect(yin(noise, SR).freq).toBe(0);
  });
});

describe('onsets', () => {
  it('finds each separated note', () => {
    const { targets, buf } = render({ delay: 0.3 });
    const on = detectOnsets(analyzeFrames(buf, SR));
    for (const t of targets) expect(Math.min(...on.map((o) => Math.abs(o - (t.start + 0.3))))).toBeLessThan(0.06);
  });
});

describe('scoring', () => {
  it('gives a clean take a high score and recovers latency', () => {
    const r = run({ delay: 0.25 });
    expect(r.pitch).toBeGreaterThanOrEqual(97);
    expect(r.rhythm).toBeGreaterThanOrEqual(90);
    expect(r.completeness).toBe(100);
    expect(r.efficiency).toBeGreaterThanOrEqual(95);
    expect(r.offset).toBeCloseTo(0.25, 1);
  });
  it('measures detuning in cents and lowers pitch score', () => {
    const r = run({ cents: [0, 35, 35, 35, -35, -35, -35, -35] });
    expect(r.notes[1].cents!).toBeGreaterThan(28);
    expect(r.notes[4].cents!).toBeLessThan(-28);
    expect(r.pitch).toBeLessThan(75);
    expect(r.pitch).toBeGreaterThan(30);
  });
  it('penalises uneven timing', () => {
    const steady = run({}).rhythm;
    const ragged = run({ jitter: [0, 0.22, -0.02, 0.25, 0, 0.2, -0.02, 0.24] }).rhythm;
    expect(ragged).toBeLessThan(steady - 25);
  });
  it('reports missing notes', () => {
    const r = run({ skip: [2, 5] });
    expect(r.completeness).toBeLessThan(90);
    expect(r.notes[2].present).toBe(false);
    expect(r.pitch).toBeLessThan(80);
  });
  it('flags octave errors as wrong', () => {
    const r = run({ octave: [3] });
    expect(r.notes[3].octaveError).toBe(true);
    expect(r.notes[3].score).toBe(0);
  });
  it('ignores metronome clicks bleeding into the microphone', () => {
    const buf = new Float32Array(SR * 9);
    for (let beat = 0; beat < 8; beat++) {
      for (let i = 0; i < SR * 0.045; i++) buf[Math.round((beat + 0.2) * SR) + i] = 0.25 * Math.sin((2 * Math.PI * 4100 * i) / SR) * Math.exp(-i / (SR * 0.012));
    }
    const frames = analyzeFrames(buf, SR);
    expect(detectOnsets(frames)).toEqual([]);
    expect(scoreTake(render({}).targets, frames, { offsetRange: [0, 0.5] }).efficiency).toBe(0);
  });
  it('scores silence as zero', () => {
    const { targets } = render({});
    const r = scoreTake(targets, analyzeFrames(new Float32Array(SR * 8), SR), { offsetRange: [0, 0.5] });
    expect(r.efficiency).toBe(0);
  });
});
