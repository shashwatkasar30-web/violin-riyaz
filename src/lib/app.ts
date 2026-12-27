// Curriculum access and derived progress shared by the pages.
import raw from '../data/curriculum.json';
import { nameToMidi, noteMidi } from './notation.ts';
import { passesGate, type State, type Take } from './store.ts';
import type { Curriculum, Piece } from './types.ts';

export const data = raw as unknown as Curriculum & { suzuki: { book: number; title: string; week: number }[] };

/** False in the public build, which leaves out the scanned book (it is not ours to publish). */
export const HAS_SCANS = import.meta.env.MODE !== 'pages';
if (!HAS_SCANS) for (const r of data.ragas) r.note = r.note?.replace(/the scans?\b/g, 'your copy of the book');
const byId = new Map(data.pieces.map((p) => [p.id, p]));

/** A piece, with the player's own notation swapped in if they pasted some. */
export function getPiece(id: string, custom: State['custom']): Piece | undefined {
  const p = byId.get(id);
  const mine = custom[id];
  if (!p || !mine) return p;
  return { ...p, notes: mine.notes, mode: mine.mode, startBeat: 0, tip: 'Your own notation.', source: 'Notation you pasted.' };
}

/** Highest week open to the player: each gate unlocks the next week. */
export function openWeek(takes: Take[], unlockAll: boolean) {
  if (unlockAll) return 24;
  let w = 1;
  while (w < 24 && passesGate(takes, data.weeks[w - 1].gate)) w++;
  return w;
}

export const isLocked = (p: Piece, takes: Take[], unlockAll: boolean) =>
  p.category === 'song' && p.week > openWeek(takes, unlockAll);

/** Sa used to show a western piece in sargam: the tonic of its key, near middle D. */
export function tonicFor(p: Piece, saMidi: number) {
  if (p.mode === 'sargam') return saMidi;
  const root = (p.key ?? 'D').replace(/m$/, '');
  const base = nameToMidi(`${root}4`);
  const lowest = Math.min(...p.notes.flatMap((n) => (n.n === null ? [] : [noteMidi(p, n.n, saMidi)])));
  return base - lowest > 7 ? base - 12 : base;
}

export const go = (path: string) => { location.hash = path; };

export const CATEGORY_LABEL: Record<string, string> = {
  tone: 'Tone', alankar: 'Alankar', raga: 'Raga', bowing: 'Bowing', carnatic: 'Carnatic', western: 'Western', song: 'Song', reading: 'Reading',
};
