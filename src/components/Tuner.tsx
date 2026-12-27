// Live pitch: one hook that listens, a cents needle and a scrolling contour.
import { useEffect, useRef, useState } from 'react';
import { audio } from '../lib/audio.ts';
import { midiName, swaraLabel } from '../lib/notation.ts';
import { lowpass, WINDOW, yin } from '../lib/pitch.ts';
import { freqToMidi, type Target } from '../lib/score.ts';

export interface Live { time: number; midi: number | null; rms: number }

/** Reads the microphone stream about 25 times a second. */
export function usePitch(stream: MediaStream | null, onFrame?: (f: Live) => void) {
  const [live, setLive] = useState<Live>({ time: 0, midi: null, rms: 0 });
  const cb = useRef(onFrame);
  cb.current = onFrame;
  useEffect(() => {
    if (!stream) return;
    const ac = audio();
    const src = ac.createMediaStreamSource(stream);
    const analyser = ac.createAnalyser();
    analyser.fftSize = 4096;
    src.connect(analyser);
    const buf = new Float32Array(4096);
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(buf);
      const r = yin(lowpass(buf, ac.sampleRate).subarray(4096 - WINDOW), ac.sampleRate);
      const f = { time: ac.currentTime, midi: r.freq ? freqToMidi(r.freq) : null, rms: r.rms };
      setLive(f);
      cb.current?.(f);
    }, 40);
    return () => { clearInterval(timer); src.disconnect(); setLive({ time: 0, midi: null, rms: 0 }); };
  }, [stream]);
  return live;
}

const centsColour = (c: number) => (Math.abs(c) <= 10 ? 'var(--good)' : c > 0 ? 'var(--sharp)' : 'var(--flat)');

export function TunerReadout({ midi, saMidi, a4, target }: { midi: number | null; saMidi: number; a4: number; target?: number | null }) {
  // measure against the written note when there is one, else the nearest semitone
  const m = midi === null ? null : midi - 12 * Math.log2(a4 / 440);
  const ref = m === null ? null : target ?? Math.round(m);
  const cents = m === null || ref === null ? 0 : Math.round((m - ref) * 100);
  const x = 150 + Math.max(-50, Math.min(50, cents)) * 2.6;
  const colour = m === null ? 'var(--line)' : centsColour(cents);
  return (
    <div className="flex flex-wrap items-center gap-5" aria-live="off">
      <div className="w-36">
        <div className="font-display text-5xl tabular-nums" style={{ color: colour }}>{m === null ? '––' : midiName(m)}</div>
        <div className="text-lg">{m === null ? 'Play a note' : swaraLabel(Math.round(m) - saMidi)}</div>
      </div>
      <svg viewBox="0 0 300 70" className="w-full max-w-sm" role="img" aria-label={m === null ? 'No pitch' : `${cents} cents ${cents > 0 ? 'sharp' : 'flat'}`}>
        <rect x={150 - 26} y="14" width="52" height="30" fill="var(--good)" opacity="0.18" />
        {[-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50].map((c) => (
          <line key={c} x1={150 + c * 2.6} x2={150 + c * 2.6} y1={c === 0 ? 8 : 20} y2="44" stroke="var(--soft)" strokeWidth={c === 0 ? 2 : 1} />
        ))}
        <rect x={x - 3} y="6" width="6" height="46" rx="3" fill={colour} />
        <text x="10" y="66" fontSize="13" fill="var(--flat)">♭ flat</text>
        <text x="150" y="66" fontSize="13" fill="var(--ink)" textAnchor="middle">{m === null ? 'cents' : `${cents > 0 ? '+' : ''}${cents} cents`}</text>
        <text x="290" y="66" fontSize="13" fill="var(--sharp)" textAnchor="end">sharp ♯</text>
      </svg>
    </div>
  );
}

const SPAN = 8; // seconds shown

/** Scrolling pitch trace with the written notes drawn as bars. */
export function Contour({ history, targets, origin, saMidi }: {
  history: React.RefObject<Live[]>; targets?: Target[]; origin?: React.RefObject<number | null>; saMidi: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const c = ref.current;
      if (!c) return;
      const dpr = window.devicePixelRatio || 1;
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const g = c.getContext('2d')!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const css = getComputedStyle(c);
      const colour = (v: string) => css.getPropertyValue(v);
      const pts = history.current;
      const now = audio().currentTime;
      const wanted = targets?.flatMap((t) => (t.midi === null ? [] : [t.midi])) ?? [];
      const lo = (wanted.length ? Math.min(...wanted) : saMidi - 5) - 2;
      const hi = (wanted.length ? Math.max(...wanted) : saMidi + 14) + 2;
      const y = (m: number) => h - ((m - lo) / (hi - lo)) * h;
      const x = (time: number) => w * 0.75 + ((time - now) / SPAN) * w;
      g.font = '12px Mukta, sans-serif';
      for (let m = Math.ceil(lo); m <= hi; m++) {
        const rel = (((m - saMidi) % 12) + 12) % 12;
        if (rel !== 0 && rel !== 7) continue;
        g.fillStyle = colour('--color-line');
        g.fillRect(0, y(m), w, 1);
        g.fillStyle = colour('--color-soft');
        g.fillText(`${rel === 0 ? 'Sa' : 'Pa'} ${midiName(m)}`, 4, y(m) - 3);
      }
      const t0 = origin?.current;
      if (targets && t0 != null) {
        g.fillStyle = colour('--color-gold');
        g.globalAlpha = 0.45;
        for (const t of targets) {
          if (t.midi !== null) g.fillRect(x(t0 + t.start), y(t.midi) - 5, Math.max(2, (t.dur / SPAN) * w - 2), 10);
        }
        g.globalAlpha = 1;
      }
      g.strokeStyle = colour('--color-accent');
      g.lineWidth = 3;
      g.beginPath();
      let pen = false;
      for (const p of pts) {
        if (p.midi === null) { pen = false; continue; }
        if (pen) g.lineTo(x(p.time), y(p.midi));
        else g.moveTo(x(p.time), y(p.midi));
        pen = true;
      }
      g.stroke();
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [history, targets, origin, saMidi]);
  return <canvas ref={ref} className="h-48 w-full rounded-md border border-line bg-sunk" aria-label="Live pitch graph" />;
}
