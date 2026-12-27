import { describe, expect, it } from 'vitest';
import { toAbc } from '../src/lib/abc.ts';
import { parseSargam, parseWestern, totalBeats } from '../src/lib/notation.ts';
import { tala } from '../src/lib/talas.ts';
import data from '../src/data/curriculum.json';
import type { Curriculum } from '../src/lib/types.ts';

const c = data as unknown as Curriculum;
const pc = (n: number) => ((n % 12) + 12) % 12;

describe('Tantu Lipi transcriptions', () => {
  const comps = c.pieces.filter((p) => p.taal && p.category === 'raga');
  it('every composition fills whole tala cycles', () => {
    const bad = comps.filter((p) => Math.abs((totalBeats(p.notes) / tala(p.taal!).beats) % 1) > 1e-6)
      .map((p) => `${p.id}: ${totalBeats(p.notes)} beats`);
    expect(bad).toEqual([]);
  });
  it('compositions stay inside their raga', () => {
    // p.32 writes one shuddha Ni in the Kafi antara (flagged in the raga note)
    const allowed: Record<string, number[]> = { kafi: [11], chhayanat: [10] };
    const bad: string[] = [];
    for (const p of comps) {
      const r = c.ragas.find((x) => x.id === p.ragaId)!;
      const set = new Set([...parseSargam(`${r.aroha} ${r.avroha} ${r.pakad}`).map((n) => pc(n.n!)), ...(allowed[r.id] ?? [])]);
      p.notes.forEach((n, i) => { if (n.n !== null && !set.has(pc(n.n))) bad.push(`${p.id} note ${i}: ${pc(n.n)}`); });
    }
    expect(bad).toEqual([]);
  });
  it('keeps bols, alankars and the alap in their scales', () => {
    const shuddha = new Set([0, 2, 4, 5, 7, 9, 11]);
    const outside = c.pieces.filter((p) => /^(bol-|alankar-|murchana|bihag-alap)/.test(p.id) && p.id !== 'alankar-23')
      .flatMap((p) => p.notes.filter((n) => n.n !== null && !shuddha.has(pc(n.n)) && !(p.id === 'bihag-alap' && pc(n.n) === 6)).map((n) => `${p.id}: ${pc(n.n!)}`));
    expect(outside).toEqual([]);
  });
  it('has no accidental octave jumps in the raga phrases', () => {
    const jumps = c.ragas.flatMap((r) => [r.aroha, r.avroha, r.pakad].flatMap((t) => parseSargam(t)
      .flatMap((n, i, all) => (i && Math.abs(n.n! - all[i - 1].n!) >= 9 ? [`${r.id}: ${t}`] : []))));
    expect(jumps).toEqual([]);
  });
  it('has all 31 ragas and 24 alankars', () => {
    expect(c.ragas).toHaveLength(31);
    expect(c.pieces.filter((p) => /^alankar-\d+$/.test(p.id))).toHaveLength(24);
  });
});

describe('curriculum', () => {
  it('has 24 weeks of 60-90 minutes', () => {
    expect(c.weeks).toHaveLength(24);
    for (const w of c.weeks) {
      const m = w.segments.reduce((a, s) => a + s.minutes, 0);
      expect(m).toBeGreaterThanOrEqual(60);
      expect(m).toBeLessThanOrEqual(90);
      expect(w.segments.find((s) => s.block === 'Song')!.pieceIds.length).toBeGreaterThan(0);
    }
  });
  it('keeps every note on the violin with Sa = D', () => {
    const low = c.pieces.filter((p) => p.notes.some((n) => n.n !== null && (p.mode === 'sargam' ? 62 + n.n : n.n) < 55)).map((p) => p.id);
    expect(low).toEqual([]);
  });
  it('turns every piece into ABC with one entry per note', () => {
    for (const p of c.pieces) {
      const { abc, noteOf } = toAbc(p, { saMidi: 62, names: 'western' });
      expect(abc).toContain('K:');
      expect(new Set(noteOf).size, p.id).toBe(p.notes.length);
    }
  });
  it('western bars line up', () => {
    // a pickup is either balanced by a short last bar, or the piece ends on a full bar
    const whole = (beats: number, bar: number) => Math.abs((beats / bar) - Math.round(beats / bar)) < 1e-6;
    const bad = c.pieces.filter((p) => p.mode === 'western' && !p.slot && p.category !== 'bowing' && p.category !== 'reading')
      .filter((p) => !whole(totalBeats(p.notes), p.bars[0]) && !whole(totalBeats(p.notes) - (p.startBeat ? p.bars[0] - p.startBeat : 0), p.bars[0]))
      .map((p) => `${p.id}: ${totalBeats(p.notes)} beats, start ${p.startBeat}, bar ${p.bars[0]}`);
    expect(bad).toEqual([]);
  });
});

describe('parsers', () => {
  it('splits beats and sustains', () => {
    expect(parseSargam('SR G- - -P').map((n) => [n.n, n.d])).toEqual([[0, 0.5], [2, 0.5], [4, 2.5], [7, 0.5]]);
    expect(parseSargam("N, S' r").map((n) => n.n)).toEqual([-1, 12, 1]);
    expect(() => parseSargam('X')).toThrow();
  });
  it('reads western tokens', () => {
    expect(parseWestern('(A4:0.5 B4:0.5) R A4+D4:2').map((n) => [n.n, n.d])).toEqual([[69, 0.5], [71, 0.5], [null, 1], [69, 2]]);
  });
});
