// Violin tuning targets (pure fifths from A) and the instruction to show for a given error.
const FIFTH = 7.01955;

export const STRINGS = [
  { name: 'A', midi: 69, where: 'Second thinnest, between D and E' },
  { name: 'D', midi: 69 - FIFTH, where: 'Between G and A' },
  { name: 'G', midi: 69 - 2 * FIFTH, where: 'Thickest, lowest sound' },
  { name: 'E', midi: 69 + FIFTH, where: 'Thinnest, highest sound' },
] as const;

const NAMES = ['Sa', 'komal Re', 'Re', 'komal Ga', 'Ga', 'Ma', 'tivra Ma', 'Pa', 'komal Dha', 'Dha', 'komal Ni', 'Ni'];
export const swaraName = (semi: number) => NAMES[((semi % 12) + 12) % 12];

export function tuningStep(cents: number | null): { state: 'none' | 'ok' | 'low' | 'high'; text: string } {
  if (cents === null) return { state: 'none', text: 'Bow the open string softly and long.' };
  const c = Math.round(cents);
  const state = c < 0 ? 'low' : 'high';
  if (Math.abs(c) <= 4) return { state: 'ok', text: 'In tune. Hold it.' };
  // beyond two and a half semitones it is probably another string or a harmonic
  if (Math.abs(c) > 250) return { state, text: `Far ${c < 0 ? 'below' : 'above'} this string. Check you are bowing the right one before turning anything.` };
  const tool = Math.abs(c) > 50 ? 'peg' : 'fine tuner';
  return c < 0
    ? { state, text: `${-c} cents flat: tighten with the ${tool}.` }
    : { state, text: `${c} cents sharp: loosen with the ${tool}, then come up from below.` };
}
