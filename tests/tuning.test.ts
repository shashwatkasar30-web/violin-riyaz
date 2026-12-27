import { describe, expect, it } from 'vitest';
import { midiToFreq } from '../src/lib/score.ts';
import { STRINGS, swaraName, tuningStep } from '../src/lib/tuning.ts';

describe('tuning guide', () => {
  it('uses pure fifths from A 440', () => {
    expect(STRINGS.map((s) => +midiToFreq(s.midi).toFixed(1))).toEqual([440, 293.3, 195.6, 660]);
  });
  it('says which way to turn and with what', () => {
    expect(tuningStep(null).state).toBe('none');
    expect(tuningStep(3).state).toBe('ok');
    expect(tuningStep(-20).text).toContain('tighten with the fine tuner');
    expect(tuningStep(90).text).toContain('loosen with the peg');
    expect(tuningStep(-700).text).toContain('right one');
  });
  it('names the open strings for Sa = D', () => {
    expect([55, 62, 69, 76].map((m) => swaraName(m - 62))).toEqual(['Ma', 'Sa', 'Pa', 'Re']);
  });
});
