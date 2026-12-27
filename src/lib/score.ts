// Efficiency scoring of a recorded take against the written notes. Pure functions.
import { noteMidi } from './notation.ts';
import { detectOnsets, type Frame } from './pitch.ts';
import type { Piece } from './types.ts';

export interface TuningOptions { saMidi: number; bpm: number; a4: number; just: boolean }

export interface Target {
  index: number;
  start: number; // seconds from the first beat
  dur: number;
  midi: number | null; // equal-tempered MIDI number, may be fractional for just intonation
  ornamented: boolean;
}

/** Cents of 5-limit just intonation minus equal temperament, per semitone above Sa. */
export const JUST_CENTS = [0, 11.7, 3.9, 15.6, -13.7, -2, -9.8, 2, 13.7, -15.6, 17.6, -11.7];

export const midiToFreq = (midi: number, a4 = 440) => a4 * 2 ** ((midi - 69) / 12);
export const freqToMidi = (f: number, a4 = 440) => 69 + 12 * Math.log2(f / a4);

export function targetsFor(piece: Piece, o: TuningOptions): Target[] {
  const spb = 60 / o.bpm;
  const a4Shift = 12 * Math.log2(o.a4 / 440);
  let beat = 0;
  return piece.notes.map((n, index) => {
    let midi: number | null = null;
    if (n.n !== null) {
      midi = noteMidi(piece, n.n, o.saMidi) + a4Shift;
      if (o.just && piece.mode === 'sargam') midi += JUST_CENTS[((n.n % 12) + 12) % 12] / 100;
    }
    const t: Target = { index, start: beat * spb, dur: n.d * spb, midi, ornamented: !!n.orn };
    beat += n.d;
    return t;
  });
}

export interface NoteResult {
  index: number;
  cents: number | null; // signed median deviation
  score: number; // 0-100 intonation
  present: boolean;
  stability: number;
  timing: number | null; // seconds late (+) or early (-) after removing latency
  octaveError: boolean;
}

export interface TakeResult {
  efficiency: number;
  pitch: number;
  rhythm: number;
  completeness: number;
  stability: number;
  offset: number; // estimated delay between the click and the playing, seconds
  tempoDrift: number; // percent faster (+) or slower (-) than the target
  notes: NoteResult[];
}

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const centsBetween = (freq: number, midi: number) => (freqToMidi(freq) - midi) * 100;

/** first frame index with t >= time */
function lower(frames: Frame[], time: number) {
  let lo = 0;
  let hi = frames.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid].t < time) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function windowFrames(frames: Frame[], from: number, to: number) {
  return frames.slice(lower(frames, from), lower(frames, to));
}

/** The delay at which the most frames sit on their written pitch. */
function findOffset(targets: Target[], frames: Frame[], [lo, hi]: [number, number]) {
  let best = lo;
  let bestScore = -1;
  for (let off = lo; off <= hi + 1e-9; off += 0.02) {
    let s = 0;
    for (const t of targets) {
      if (t.midi === null) continue;
      for (const f of windowFrames(frames, t.start + off, t.start + t.dur + off)) {
        if (!f.freq) continue;
        const c = Math.abs(centsBetween(f.freq, t.midi));
        if (c < 80) s += 1 - c / 160;
      }
    }
    if (s > bestScore + 1e-9) { bestScore = s; best = off; }
  }
  return best;
}

export function scoreTake(targets: Target[], frames: Frame[], opt: { offsetRange: [number, number] }): TakeResult {
  const sounding = targets.filter((t) => t.midi !== null);
  let offset = findOffset(targets, frames, opt.offsetRange);

  // ---- timing: onsets are only expected where something audibly changes ----
  const onsets = detectOnsets(frames);
  const timed: { index: number; start: number; dur: number; err: number | null }[] = [];
  targets.forEach((t, i) => {
    if (t.midi === null) return;
    const prev = targets[i - 1];
    const changes = !prev || prev.midi === null || Math.abs(prev.midi - t.midi) > 0.5;
    const want = t.start + offset;
    const reach = Math.max(0.16, Math.min(0.4, t.dur * 0.6));
    let err: number | null = null;
    for (const o of onsets) {
      const e = o - want;
      if (Math.abs(e) <= reach && (err === null || Math.abs(e) < Math.abs(err))) err = e;
    }
    // a repeated pitch with no audible re-attack (legato bow) cannot be timed
    if (err === null && !changes) return;
    timed.push({ index: t.index, start: t.start, dur: t.dur, err });
  });
  const errs = timed.flatMap((x) => (x.err === null ? [] : [x.err]));
  const bias = median(errs);
  offset += bias;

  const notes: NoteResult[] = targets.map((t) => {
    const empty: NoteResult = { index: t.index, cents: null, score: 0, present: false, stability: 0, timing: null, octaveError: false };
    if (t.midi === null) return { ...empty, present: true, score: 100, stability: 100 };
    // skip the attack; ornamented notes are judged on where they settle
    const head = t.ornamented ? t.dur * 0.5 : Math.min(0.08, t.dur * 0.2);
    const span = windowFrames(frames, t.start + offset + head, t.start + offset + t.dur - Math.min(0.05, t.dur * 0.1));
    const voiced = span.filter((f) => f.freq);
    if (!span.length || voiced.length / span.length < 0.4) return empty;
    const cents = voiced.map((f) => centsBetween(f.freq, t.midi!));
    const m = median(cents);
    const octaveError = Math.abs(Math.abs(m) - 1200) < 80;
    // more than two semitones away means the note was not played
    if (!octaveError && Math.abs(m) > 250) return { ...empty, cents: Math.round(m) };
    const mad = median(cents.map((c) => Math.abs(c - m)));
    const free = t.ornamented ? 30 : 10;
    return {
      index: t.index,
      cents: Math.round(m),
      score: octaveError ? 0 : Math.round(clamp(100 - ((Math.abs(m) - 10) * 100) / 50)),
      present: true,
      stability: t.ornamented ? 100 : Math.round(clamp(100 - ((mad - free) * 100) / 35)),
      timing: null,
      octaveError,
    };
  });

  let rhythmSum = 0;
  let rhythmN = 0;
  const pairs: [number, number][] = [];
  for (const x of timed) {
    const r = notes[x.index];
    rhythmN++;
    if (x.err === null || !r.present) continue;
    const e = x.err - bias;
    r.timing = e;
    const spread = Math.max(0.12, Math.min(0.22, x.dur * 0.4));
    rhythmSum += clamp(100 - ((Math.abs(e) - 0.035) * 100) / spread);
    pairs.push([x.start, e]);
  }

  // slope of timing error over the take = tempo drift
  let drift = 0;
  if (pairs.length > 2) {
    const mx = pairs.reduce((a, p) => a + p[0], 0) / pairs.length;
    const my = pairs.reduce((a, p) => a + p[1], 0) / pairs.length;
    const num = pairs.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
    const den = pairs.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
    drift = den ? -(num / den) * 100 : 0;
  }

  const scored = notes.filter((r) => targets[r.index].midi !== null);
  const weight = sounding.reduce((a, t) => a + t.dur, 0) || 1;
  const pitch = scored.reduce((a, r) => a + r.score * targets[r.index].dur, 0) / weight;
  const present = scored.filter((r) => r.present);
  const completeness = sounding.length ? (present.length / sounding.length) * 100 : 0;
  const stability = present.length ? present.reduce((a, r) => a + r.stability, 0) / present.length : 0;
  const rhythm = rhythmN ? rhythmSum / rhythmN : 0;
  const steadiness = completeness * 0.7 + stability * 0.3 * (completeness / 100);
  const efficiency = 0.5 * pitch + 0.3 * rhythm + 0.2 * steadiness;

  return {
    efficiency: Math.round(efficiency),
    pitch: Math.round(pitch),
    rhythm: Math.round(rhythm),
    completeness: Math.round(completeness),
    stability: Math.round(stability),
    offset,
    tempoDrift: Math.round(drift * 10) / 10,
    notes,
  };
}
