// Note arrays -> ABC text for the staff renderer.
import { noteMidi, swaraLabel } from './notation.ts';
import type { Piece } from './types.ts';

const MAJOR_FIFTHS: Record<string, number> = { Cb: -7, Gb: -6, Db: -5, Ab: -4, Eb: -3, Bb: -2, F: -1, C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7 };
const MINOR_FIFTHS: Record<string, number> = { Ab: -7, Eb: -6, Bb: -5, F: -4, C: -3, G: -2, D: -1, A: 0, E: 1, B: 2, 'F#': 3, 'C#': 4 };
const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
/** Staff key used when Indian material is written with Sa on each pitch class. */
export const SA_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const LETTER_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
/** scale degree (0-6) of each semitone above Sa, so komal Re is written as a lowered second */
const DEGREE = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];
const mod = (a: number, b: number) => ((a % b) + b) % b;

export function keyAlters(key: string): Record<string, number> {
  const minor = key.endsWith('m');
  const f = (minor ? MINOR_FIFTHS[key.slice(0, -1)] : MAJOR_FIFTHS[key]) ?? 0;
  const out: Record<string, number> = {};
  for (let i = 0; i < Math.abs(f); i++) {
    if (f > 0) out[SHARP_ORDER[i]] = 1;
    else out[SHARP_ORDER[6 - i]] = -1;
  }
  return out;
}

export function spell(midi: number, key: string, saMidi?: number): { letter: string; alter: number; octave: number } {
  const pc = mod(midi, 12);
  let letter: string;
  if (saMidi !== undefined) {
    const tonicLetter = SA_KEYS[mod(saMidi, 12)][0];
    letter = LETTERS[(LETTERS.indexOf(tonicLetter) + DEGREE[mod(midi - saMidi, 12)]) % 7];
  } else {
    const alters = keyAlters(key);
    const flats = Object.values(alters).some((v) => v < 0);
    letter =
      LETTERS.find((l) => mod(LETTER_PC[l] + (alters[l] ?? 0), 12) === pc) ??
      LETTERS.find((l) => LETTER_PC[l] === pc) ??
      LETTERS.find((l) => mod(LETTER_PC[l] + (flats ? -1 : 1), 12) === pc)!;
  }
  let alter = pc - LETTER_PC[letter];
  if (alter > 6) alter -= 12;
  if (alter < -6) alter += 12;
  return { letter, alter, octave: Math.round((midi - alter - LETTER_PC[letter]) / 12) - 1 };
}

const ACC: Record<string, string> = { '-2': '__', '-1': '_', '0': '=', '1': '^', '2': '^^' };

function abcLen(quarters: number) {
  const n = Math.round(quarters * 16);
  if (n === 16) return '';
  let a = n;
  let b = 16;
  while (a % 2 === 0 && b % 2 === 0) { a /= 2; b /= 2; }
  return b === 1 ? String(a) : `${a === 1 ? '' : a}/${b}`;
}

const PARTS = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.375, 0.25, 0.1875, 0.125, 0.0625];
function splitLen(d: number) {
  const out: number[] = [];
  let left = d;
  while (left > 0.03) {
    const p = PARTS.find((x) => x <= left + 1e-6) ?? 0.0625;
    out.push(p);
    left -= p;
  }
  return out;
}

export interface AbcOptions { saMidi: number; names: 'off' | 'western' | 'sargam'; barsPerLine?: number }

/** Returns ABC text plus, for each written notehead in order, the index of the note it came from. */
export function toAbc(piece: Piece, opt: AbcOptions): { abc: string; noteOf: number[] } {
  const sargam = piece.mode === 'sargam';
  const key = sargam ? SA_KEYS[mod(opt.saMidi, 12)] : piece.key ?? 'C';
  const sig = keyAlters(key);
  const noteOf: number[] = [];
  let barIdx = 0;
  let barSize = piece.bars[0];
  const nextBar = () => { barIdx++; barSize = piece.bars[barIdx % piece.bars.length]; };
  // position inside the current bar (pickups and khali starts begin part-way through)
  let pos = piece.startBeat;
  while (pos >= barSize - 1e-6) { pos -= barSize; nextBar(); }
  let state: Record<string, number> = {};
  let body = '';
  let barsOnLine = 0;
  let beat = 0;
  let tupLeft = 0;
  const perLine = opt.barsPerLine ?? (piece.taal ? piece.bars.length : 4);

  piece.notes.forEach((note, i) => {
    const triplet = note.tup === 3;
    if (triplet && tupLeft === 0) { body += '(3'; tupLeft = 3; }
    const lengths: number[] = [];
    if (triplet) lengths.push(note.d * 1.5);
    else {
      let remaining = note.d;
      let p = pos;
      let k = barIdx;
      while (remaining > 0.03) {
        const size = piece.bars[k % piece.bars.length];
        const take = Math.min(remaining, size - p);
        lengths.push(...splitLen(take));
        remaining -= take;
        p += take;
        if (p >= size - 1e-6) { p = 0; k++; }
      }
    }
    lengths.forEach((len, j) => {
      let tok = '';
      if (j === 0) {
        if (note.slur === 'start') tok += '(';
        if (note.stacc) tok += '.';
        if (note.accent) tok += '!>!';
        if (note.bow) tok += note.bow === 'up' ? 'u' : 'v';
        if (note.orn === 'meend' || note.orn === 'jaaru') tok += '!slide!';
        if (note.orn === 'kampita') tok += '!trill!';
        if (note.n !== null && opt.names !== 'off') {
          const midi = noteMidi(piece, note.n, opt.saMidi);
          let label: string;
          if (opt.names === 'sargam') label = swaraLabel(sargam ? note.n : note.n - opt.saMidi);
          else {
            const s = spell(midi, key, sargam ? opt.saMidi : undefined);
            label = s.letter + (s.alter === 1 ? '#' : s.alter === -1 ? 'b' : '');
          }
          tok += `"_${label}"`;
        }
      }
      if (note.n === null) tok += 'z';
      else {
        const midis = [noteMidi(piece, note.n, opt.saMidi)];
        if (note.dbl !== undefined) midis.push(noteMidi(piece, note.dbl, opt.saMidi));
        const heads = midis.map((midi) => {
          const s = spell(midi, key, sargam ? opt.saMidi : undefined);
          const slot = s.letter + s.octave;
          const current = state[slot] ?? sig[s.letter] ?? 0;
          let h = current === s.alter ? '' : ACC[String(s.alter)];
          state[slot] = s.alter;
          h += s.octave >= 5 ? s.letter.toLowerCase() + "'".repeat(s.octave - 5) : s.letter + ','.repeat(4 - s.octave);
          return h;
        });
        tok += heads.length > 1 ? `[${heads.join('')}]` : heads[0];
      }
      tok += abcLen(len);
      noteOf.push(i);
      if (j < lengths.length - 1 && note.n !== null) tok += '-';
      if (j === lengths.length - 1 && note.slur === 'end') tok += ')';
      body += tok;
      const real = triplet ? note.d : len;
      pos += real;
      beat += real;
      if (pos >= barSize - 1e-6) {
        pos = 0;
        nextBar();
        state = {};
        body += ' | ';
        if (++barsOnLine >= perLine) { body += '\n'; barsOnLine = 0; }
      } else if (Math.abs(beat - Math.round(beat)) < 1e-3) body += ' ';
    });
    if (triplet) tupLeft--;
  });
  // exercises without a stated meter must not claim one
  const meter = piece.taal ? 'none' : piece.meter ?? 'none';
  const abc = `X:1\n%%stretchlast 0.6\nM:${meter}\nL:1/4\nK:${key} clef=treble\n${body.trim().replace(/\|$/, '|]')}`;
  return { abc, noteOf };
}
