import type { Note, Ornament, Piece } from './types.ts';

export const SWARAS = ['S', 'r', 'R', 'g', 'G', 'm', 'M', 'P', 'd', 'D', 'n', 'N'] as const;
const DEVA: Record<string, string> = { S: 'सा', r: 'रे', R: 'रे', g: 'ग', G: 'ग', m: 'म', M: 'म', P: 'प', d: 'ध', D: 'ध', n: 'नि', N: 'नि' };
const LATIN: Record<string, string> = { S: 'Sa', r: 'Re', R: 'Re', g: 'Ga', G: 'Ga', m: 'Ma', M: 'Ma', P: 'Pa', d: 'Dha', D: 'Dha', n: 'Ni', N: 'Ni' };
export const KOMAL = new Set(['r', 'g', 'd', 'n']);
export const PITCH_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

const mod = (a: number, b: number) => ((a % b) + b) % b;

export function swaraInfo(semi: number) {
  const ch = SWARAS[mod(semi, 12)];
  return { ch, deva: DEVA[ch], latin: LATIN[ch], komal: KOMAL.has(ch), tivra: ch === 'M', octave: Math.floor(semi / 12) };
}

export const swaraLabel = (semi: number) => {
  const s = swaraInfo(semi);
  const octave = s.octave > 0 ? "'".repeat(s.octave) : ','.repeat(-s.octave);
  return `${s.komal ? 'k.' : ''}${s.latin}${s.tivra ? '#' : ''}${octave}`;
};

export const midiName = (midi: number) => {
  const r = Math.round(midi);
  return `${PITCH_NAMES[mod(r, 12)]}${Math.floor(r / 12) - 1}`;
};

const ORN: Record<string, Ornament> = { '~': 'meend', '^': 'kan', '*': 'kampita', '%': 'nokku', '/': 'jaaru', '!': 'sphurita', '&': 'vibrato' };
const SW_RE = /([~^*%/!&]?)(?:([SrRgGmMPdDnN])([',]*)|(-))/g;

/**
 * Compact sargam: one space-separated token per beat, several swaras in a token split the beat.
 * "'" taar, "," mandra, "-" sustain, "|" ignored, "token:4" lasts four beats.
 * Prefixes: ~ meend, ^ kan, * kampita, % nokku, / jaaru, ! sphurita, & vibrato.
 */
export function parseSargam(src: string): Note[] {
  const out: Note[] = [];
  for (const raw of src.split(/\s+/)) {
    if (!raw || raw === '|') continue;
    const [tok, len] = raw.split(':');
    const units = [...tok.matchAll(SW_RE)];
    if (!units.length || units.map((u) => u[0]).join('') !== tok) throw new Error(`Bad sargam token "${raw}"`);
    const d = (len ? Number(len) : 1) / units.length;
    for (const [, orn, ch, oct, sustain] of units) {
      if (sustain) {
        const last = out[out.length - 1];
        if (last) {
          last.d += d;
          delete last.tup;
        } else out.push({ n: null, d });
        continue;
      }
      const shift = [...oct].reduce((a, c) => a + (c === "'" ? 12 : -12), 0);
      const note: Note = { n: SWARAS.indexOf(ch as (typeof SWARAS)[number]) + shift, d };
      if (orn) note.orn = ORN[orn];
      if (units.length === 3 && !tok.includes('-')) note.tup = 3;
      out.push(note);
    }
  }
  return out;
}

const LETTER_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function nameToMidi(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`Bad pitch "${name}"`);
  return LETTER_PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
}

/**
 * Western tokens: "D4:1.5", "R:2" rest, default length 1. "(" slur start, ")" slur end,
 * suffixes: "." staccato, ">" accent, "~" vibrato, "v" up-bow, "n" down-bow; "A4+D4" double stop.
 */
export function parseWestern(src: string): Note[] {
  const out: Note[] = [];
  for (const tok of src.split(/\s+/)) {
    if (!tok || tok === '|') continue;
    const m = /^(\()?(R|[A-G][#b]?\d)(?:\+([A-G][#b]?\d))?(?::(\d*\.?\d+))?([.>~vn]*)(\))?$/.exec(tok);
    if (!m) throw new Error(`Bad note token "${tok}"`);
    const [, open, name, dbl, len, marks, close] = m;
    const note: Note = { n: name === 'R' ? null : nameToMidi(name), d: len ? Number(len) : 1 };
    if (dbl) note.dbl = nameToMidi(dbl);
    if (open) note.slur = 'start';
    if (close) note.slur = 'end';
    if (marks.includes('.')) note.stacc = true;
    if (marks.includes('>')) note.accent = true;
    if (marks.includes('~')) note.orn = 'vibrato';
    if (marks.includes('v')) note.bow = 'up';
    if (marks.includes('n')) note.bow = 'down';
    out.push(note);
  }
  return out;
}

export const noteMidi = (piece: Pick<Piece, 'mode'>, n: number, saMidi: number) => (piece.mode === 'sargam' ? saMidi + n : n);

export const totalBeats = (notes: Note[]) => notes.reduce((a, n) => a + n.d, 0);

/** Parse text the user pasted for a repertoire slot. */
export function parseUserNotation(mode: 'sargam' | 'western', text: string): Note[] {
  const notes = mode === 'sargam' ? parseSargam(text) : parseWestern(text);
  if (!notes.some((n) => n.n !== null)) throw new Error('No notes found.');
  if (notes.some((n) => !(n.d > 0 && n.d <= 32))) throw new Error('Every note needs a length between 0 and 32 beats.');
  return notes;
}
