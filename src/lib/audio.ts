// Web Audio synthesis: tanpura drone, tala metronome, reference playback.
import { midiToFreq, type Target } from './score.ts';
import { tala } from './talas.ts';

let ctx: AudioContext | null = null;
export function audio(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

// ---------- tanpura ----------

/** One plucked tanpura string: harmonics that bloom late imitate the jawari bridge. */
function pluck(ac: AudioContext, freq: number, secs: number): AudioBuffer {
  const sr = ac.sampleRate;
  const buf = ac.createBuffer(1, Math.round(sr * secs), sr);
  const d = buf.getChannelData(0);
  const partials = Math.min(28, Math.floor(8000 / freq));
  for (let h = 1; h <= partials; h++) {
    const amp = 1 / h ** 0.75;
    const bloom = 0.04 + h * 0.035; // higher harmonics peak later
    const decay = secs / (1 + h * 0.06);
    const w = (2 * Math.PI * freq * h * (1 + 0.00006 * h * h)) / sr;
    const phase = h * 1.7;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr;
      const env = (t / bloom) * Math.exp(1 - t / bloom) * 0.6 + 0.4 * Math.min(1, t * 80);
      d[i] += amp * env * Math.exp(-t / (decay * 0.55)) * Math.sin(w * i + phase);
    }
  }
  let peak = 0;
  for (const v of d) peak = Math.max(peak, Math.abs(v));
  const fade = Math.round(sr * 0.2);
  for (let i = 0; i < d.length; i++) d[i] = (d[i] / peak) * Math.min(1, (d.length - i) / fade);
  return buf;
}

export type DroneFirst = 'Pa' | 'Ma' | 'Ni';
const FIRST: Record<DroneFirst, number> = { Pa: -5, Ma: -7, Ni: -1 };

export interface Drone { stop(): void; setVolume(v: number): void }

export function startTanpura(saMidi: number, first: DroneFirst, a4: number, volume: number): Drone {
  const ac = audio();
  const out = ac.createGain();
  out.gain.value = volume;
  out.connect(ac.destination);
  // strings: first (Pa/Ma/Ni), two middle Sa, low Sa
  const strings = [saMidi + FIRST[first], saMidi, saMidi, saMidi - 12];
  const buffers = strings.map((m, i) => pluck(ac, midiToFreq(m, a4) * (i === 2 ? 1.0012 : 1), 4.6));
  const gap = [1.15, 0.85, 0.85, 1.55];
  let next = ac.currentTime + 0.05;
  let i = 0;
  const live = new Set<AudioBufferSourceNode>();
  const timer = setInterval(() => {
    while (next < ac.currentTime + 1.2) {
      const src = ac.createBufferSource();
      src.buffer = buffers[i % 4];
      const g = ac.createGain();
      g.gain.value = i % 4 === 3 ? 0.4 : 0.28;
      src.connect(g).connect(out);
      src.start(next);
      live.add(src);
      src.onended = () => live.delete(src);
      next += gap[i % 4];
      i++;
    }
  }, 200);
  return {
    stop() {
      clearInterval(timer);
      out.gain.setTargetAtTime(0, ac.currentTime, 0.15);
      setTimeout(() => { live.forEach((s) => s.stop()); out.disconnect(); }, 700);
    },
    setVolume(v) { out.gain.setTargetAtTime(v, ac.currentTime, 0.05); },
  };
}

// ---------- metronome ----------

export type Accent = 'sam' | 'vibhag' | 'beat';

export function click(at: number, accent: Accent, volume = 0.6) {
  const ac = audio();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'triangle';
  // clicks sit well above the range the analyser keeps, so speaker bleed is filtered out of takes
  osc.frequency.value = accent === 'sam' ? 5200 : accent === 'vibhag' ? 4600 : 4100;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(volume * (accent === 'sam' ? 1 : accent === 'vibhag' ? 0.7 : 0.4), at + 0.002);
  g.gain.exponentialRampToValueAtTime(0.001, at + 0.045);
  osc.connect(g).connect(ac.destination);
  osc.start(at);
  osc.stop(at + 0.06);
}

export function accentFor(talaId: string, beat: number): Accent {
  const t = tala(talaId);
  const b = ((beat % t.beats) + t.beats) % t.beats;
  if (b === 0) return 'sam';
  let acc = 0;
  for (const v of t.vibhags) { if (b === acc) return 'vibhag'; acc += v; }
  return 'beat';
}

export interface Metronome { stop(): void }

export function startMetronome(
  talaId: string, bpm: number,
  opts: { startAt?: number; startBeat?: number; volume?: number; count?: number; onBeat?: (beat: number) => void } = {},
): Metronome {
  const ac = audio();
  const t = tala(talaId);
  const spb = 60 / bpm;
  let next = opts.startAt ?? ac.currentTime + 0.08;
  let beat = opts.startBeat ?? 0;
  let played = 0;
  const pending = new Set<ReturnType<typeof setTimeout>>();
  const tick = () => {
    while (next < ac.currentTime + 0.15 && (opts.count === undefined || played < opts.count)) {
      const b = ((beat % t.beats) + t.beats) % t.beats;
      click(next, accentFor(talaId, beat), opts.volume ?? 0.6);
      if (opts.onBeat) {
        const id = setTimeout(() => { pending.delete(id); opts.onBeat!(b); }, Math.max(0, (next - ac.currentTime) * 1000));
        pending.add(id);
      }
      next += spb;
      beat++;
      played++;
    }
  };
  tick();
  const timer = setInterval(tick, 30);
  return { stop() { clearInterval(timer); pending.forEach(clearTimeout); } };
}

// ---------- reference playback ----------

export function playTargets(targets: Target[]): { stop(): void; duration: number } {
  const ac = audio();
  const out = ac.createGain();
  out.gain.value = 0.22;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 3200;
  filter.connect(out).connect(ac.destination);
  const t0 = ac.currentTime + 0.1;
  const oscs: OscillatorNode[] = [];
  for (const t of targets) {
    if (t.midi === null) continue;
    const at = t0 + t.start;
    // target pitches already include the A4 offset
    const freq = midiToFreq(t.midi);
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, at);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(1, at + Math.min(0.05, t.dur / 3));
    g.gain.setValueAtTime(1, at + Math.max(0.05, t.dur - 0.06));
    g.gain.linearRampToValueAtTime(0, at + t.dur);
    osc.connect(g).connect(filter);
    osc.start(at);
    osc.stop(at + t.dur + 0.02);
    oscs.push(osc);
  }
  const last = targets[targets.length - 1];
  return {
    duration: last ? last.start + last.dur : 0,
    stop() { oscs.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } }); out.disconnect(); },
  };
}

// ---------- microphone ----------

export async function openMic(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('This browser cannot reach the microphone. Open the app on http://localhost or 127.0.0.1, or upload a recording instead.');
  }
  try {
    // processing would distort the violin's pitch and level
    return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) {
    const name = (e as DOMException).name;
    if (name === 'NotAllowedError') throw new Error('Microphone permission was blocked. Allow it from the address bar and try again, or upload a recording.');
    if (name === 'NotFoundError') throw new Error('No microphone found. Plug one in, or upload a recording.');
    throw new Error(`Microphone unavailable (${name}). You can upload a recording instead.`);
  }
}

export async function decode(blob: Blob): Promise<{ data: Float32Array; sampleRate: number }> {
  const buffer = await audio().decodeAudioData(await blob.arrayBuffer());
  const data = new Float32Array(buffer.length);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i++) data[i] += ch[i] / buffer.numberOfChannels;
  }
  return { data, sampleRate: buffer.sampleRate };
}
