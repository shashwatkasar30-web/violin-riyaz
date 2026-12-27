// YIN pitch detection (de Cheveigné & Kawahara 2002) and onset detection. Pure functions.

export interface Frame { t: number; freq: number; clarity: number; rms: number }

export const WINDOW = 2048;
export const FMIN = 150; // below violin G3 (196 Hz) with room for flat playing
export const FMAX = 2200;
const SILENCE = 0.006;

export function yin(buf: Float32Array, sampleRate: number, threshold = 0.15): { freq: number; clarity: number; rms: number } {
  const maxLag = Math.min(Math.ceil(sampleRate / FMIN), buf.length >> 1);
  const minLag = Math.max(2, Math.floor(sampleRate / FMAX));
  const W = buf.length - maxLag;
  let energy = 0;
  for (let i = 0; i < buf.length; i++) energy += buf[i] * buf[i];
  const rms = Math.sqrt(energy / buf.length);
  const none = { freq: 0, clarity: 0, rms };
  if (rms < SILENCE) return none;

  const d = new Float32Array(maxLag + 1);
  d[0] = 1;
  let running = 0;
  for (let lag = 1; lag <= maxLag; lag++) {
    let sum = 0;
    for (let i = 0; i < W; i++) {
      const x = buf[i] - buf[i + lag];
      sum += x * x;
    }
    running += sum;
    d[lag] = running ? (sum * lag) / running : 1;
  }
  let best = -1;
  for (let lag = minLag; lag < maxLag; lag++) {
    if (d[lag] < threshold) {
      while (lag + 1 < maxLag && d[lag + 1] < d[lag]) lag++;
      best = lag;
      break;
    }
  }
  if (best < 0) return none;
  const a = d[best - 1];
  const b = d[best];
  const c = d[best + 1];
  const denom = a - 2 * b + c;
  const shift = denom ? (a - c) / (2 * denom) : 0;
  return { freq: sampleRate / (best + shift), clarity: 1 - b, rms };
}

export const HOP = 768;

/** Two cascaded biquad low-passes: keeps violin fundamentals, removes metronome clicks and hiss. */
export function lowpass(data: Float32Array, sampleRate: number, cutoff = 2400): Float32Array {
  const w = (2 * Math.PI * cutoff) / sampleRate;
  const alpha = Math.sin(w) / (2 * Math.SQRT1_2);
  const cos = Math.cos(w);
  const a0 = 1 + alpha;
  const b0 = (1 - cos) / 2 / a0;
  const b1 = (1 - cos) / a0;
  const a1 = (-2 * cos) / a0;
  const a2 = (1 - alpha) / a0;
  let out = data;
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(out.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < out.length; i++) {
      const x = out[i];
      const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
      next[i] = y;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
    }
    out = next;
  }
  return out;
}

const frameAt = (data: Float32Array, sampleRate: number, start: number): Frame => ({
  t: (start + WINDOW / 2) / sampleRate,
  ...yin(data.subarray(start, start + WINDOW), sampleRate),
});

export function analyzeFrames(raw: Float32Array, sampleRate: number): Frame[] {
  const data = lowpass(raw, sampleRate);
  const out: Frame[] = [];
  for (let s = 0; s + WINDOW <= data.length; s += HOP) out.push(frameAt(data, sampleRate, s));
  return out;
}

/** Same as analyzeFrames but yields to the browser so the page stays responsive. */
export async function analyzeFramesAsync(raw: Float32Array, sampleRate: number, onProgress?: (p: number) => void): Promise<Frame[]> {
  const data = lowpass(raw, sampleRate);
  const out: Frame[] = [];
  let last = Date.now();
  for (let s = 0; s + WINDOW <= data.length; s += HOP) {
    out.push(frameAt(data, sampleRate, s));
    if (Date.now() - last > 40) {
      onProgress?.(s / data.length);
      await new Promise((r) => setTimeout(r, 0));
      last = Date.now();
    }
  }
  return out;
}

const semitones = (a: number, b: number) => Math.abs(12 * Math.log2(a / b));

/** Note starts: sound after silence, a stable change of pitch, or a bow re-attack (level dip then rise). */
export function detectOnsets(frames: Frame[]): number[] {
  const onsets: number[] = [];
  // an onset only counts if a pitched sound follows: clicks and knocks are not notes
  const add = (t: number, i: number) => {
    if (![1, 2, 3, 4].some((k) => frames[i + k]?.freq && frames[i + k + 1]?.freq)) return;
    if (!onsets.length || t - onsets[onsets.length - 1] > 0.09) onsets.push(t);
  };
  const peak = frames.reduce((m, f) => Math.max(m, f.rms), 0);
  const floor = Math.max(SILENCE, peak * 0.08);
  let held = 0; // pitch of the note currently sounding
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    if (f.rms < floor) { held = 0; continue; }
    const prev = frames[i - 1];
    // level attack: rises sharply out of the recent minimum
    let low = Infinity;
    for (let j = Math.max(0, i - 5); j < i; j++) low = Math.min(low, frames[j].rms);
    if (!prev || prev.rms < floor) add(f.t, i);
    else if (f.rms > low * 1.6 && f.rms - low > peak * 0.12 && f.rms > prev.rms * 1.15) add(f.t, i);
    if (f.freq) {
      if (!held) held = f.freq;
      else if (semitones(f.freq, held) > 0.7) {
        const next = frames[i + 2];
        if (next?.freq && semitones(next.freq, f.freq) < 0.4) {
          add(f.t, i);
          held = f.freq;
        }
      } else held = held * 0.8 + f.freq * 0.2; // follow vibrato and slow drift
    }
  }
  return onsets;
}
