// Record (or upload) a take, analyse it, score it, play it back.
import { Mic, Square, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { audio, decode, openMic, startMetronome, type Metronome } from '../lib/audio.ts';
import { midiName, totalBeats } from '../lib/notation.ts';
import { analyzeFramesAsync } from '../lib/pitch.ts';
import { scoreTake, targetsFor, type Target, type TakeResult } from '../lib/score.ts';
import { bestTake, deleteAudio, loadAudio, passesGate, saveAudio, update, useStore, type Take } from '../lib/store.ts';
import { data } from '../lib/app.ts';
import { tala, TALAS } from '../lib/talas.ts';
import type { Piece } from '../lib/types.ts';
import { setDock } from './Dock.tsx';
import { Contour, TunerReadout, usePitch, type Live } from './Tuner.tsx';

export function markNotes(result: TakeResult | null, piece: Piece): Record<number, string> | undefined {
  if (!result) return undefined;
  const out: Record<number, string> = {};
  result.notes.forEach((r) => {
    if (piece.notes[r.index]?.n === null || !piece.notes[r.index]) return;
    out[r.index] = !r.present ? 'n-miss' : r.score >= 80 ? 'n-good' : (r.cents ?? 0) > 0 ? 'n-sharp' : 'n-flat';
  });
  return out;
}

function advice(r: TakeResult, targets: Target[]) {
  const out: string[] = [];
  const off = r.notes.filter((n) => n.present && n.cents !== null && Math.abs(n.cents) > 20 && targets[n.index]?.midi !== null);
  const group = new Map<string, number[]>();
  off.forEach((n) => {
    const name = midiName(targets[n.index].midi!);
    group.set(name, [...(group.get(name) ?? []), n.cents!]);
  });
  [...group].sort((a, b) => b[1].length - a[1].length).slice(0, 3).forEach(([name, cs]) => {
    const avg = Math.round(cs.reduce((a, c) => a + c, 0) / cs.length);
    out.push(`${name} is ${Math.abs(avg)} cents ${avg > 0 ? 'sharp: move the finger back toward the scroll' : 'flat: move the finger toward the bridge'}.`);
  });
  const missed = r.notes.filter((n) => !n.present).length;
  if (missed) out.push(`${missed} note${missed > 1 ? 's were' : ' was'} missing or too short to hear.`);
  if (r.notes.some((n) => n.octaveError)) out.push('Some notes sounded an octave away. Check the string and position.');
  if (Math.abs(r.tempoDrift) > 3) out.push(`You ${r.tempoDrift > 0 ? 'rushed' : 'dragged'} by about ${Math.abs(r.tempoDrift)}%.`);
  if (r.stability < 70) out.push('Pitch wavers inside notes: slow the bow and keep the finger weight steady.');
  if (!out.length) out.push('Clean take. Raise the tempo by 4 BPM or move to the next piece.');
  return out;
}

function Waveform({ blob, result, targets, origin }: { blob: Blob; result: TakeResult; targets: Target[]; origin: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState('');
  const [peaks, setPeaks] = useState<{ p: number[]; secs: number } | null>(null);
  const [pos, setPos] = useState(0);

  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    let alive = true;
    decode(blob).then(({ data: d, sampleRate }) => {
      if (!alive) return;
      const n = 600;
      const step = Math.max(1, Math.floor(d.length / n));
      const p = Array.from({ length: n }, (_, i) => { let m = 0; for (let k = i * step; k < Math.min(d.length, (i + 1) * step); k++) m = Math.max(m, Math.abs(d[k])); return m; });
      const top = Math.max(...p, 0.001);
      setPeaks({ p: p.map((v) => v / top), secs: d.length / sampleRate });
    }).catch((e) => console.error('Waveform decode failed', e));
    return () => { alive = false; URL.revokeObjectURL(u); };
  }, [blob]);

  useEffect(() => {
    const c = canvas.current;
    if (!c || !peaks) return;
    const w = (c.width = c.clientWidth * 2);
    const h = (c.height = c.clientHeight * 2);
    const g = c.getContext('2d')!;
    const css = getComputedStyle(c);
    const col = (v: string) => css.getPropertyValue(v);
    const base = origin + result.offset;
    for (const r of result.notes) {
      const t = targets[r.index];
      if (!t || t.midi === null) continue;
      g.fillStyle = col(!r.present ? '--color-line' : r.score >= 80 ? '--color-good' : (r.cents ?? 0) > 0 ? '--color-sharp' : '--color-flat');
      g.fillRect(((base + t.start) / peaks.secs) * w, h - 12, Math.max(2, (t.dur / peaks.secs) * w - 2), 12);
    }
    peaks.p.forEach((v, i) => {
      g.fillStyle = col(i / peaks.p.length <= pos ? '--color-accent' : '--color-violet');
      const bar = Math.max(2, v * (h - 20));
      g.fillRect((i / peaks.p.length) * w, (h - 16 - bar) / 2, Math.max(1, w / peaks.p.length - 1), bar);
    });
  }, [peaks, pos, result, targets, origin]);

  return (
    <div>
      <canvas
        ref={canvas}
        className="h-24 w-full cursor-pointer rounded-md bg-sunk"
        aria-label="Waveform of your take. Click to jump."
        onClick={(e) => {
          const a = player.current;
          if (!a || !peaks) return;
          const box = e.currentTarget.getBoundingClientRect();
          a.currentTime = ((e.clientX - box.left) / box.width) * peaks.secs;
          void a.play();
        }}
      />
      <audio ref={player} src={url || undefined} controls className="mt-2 w-full" onTimeUpdate={(e) => peaks && setPos(e.currentTarget.currentTime / peaks.secs)} />
    </div>
  );
}

const Meter = ({ label, value }: { label: string; value: number }) => (
  <div>
    <div className="flex justify-between text-sm"><span>{label}</span><b className="tabular-nums">{value}%</b></div>
    <div className="h-2.5 rounded-full bg-sunk"><div className="h-full rounded-full" style={{ width: `${value}%`, background: value >= 80 ? 'var(--good)' : value >= 60 ? 'var(--gold)' : 'var(--accent)' }} /></div>
  </div>
);

type Phase = 'idle' | 'countin' | 'recording' | 'analysing';
interface Shown { take: Take; blob: Blob | null; targets: Target[] }

export function Recorder({ piece, bpm, onResult }: { piece: Piece; bpm: number; onResult: (r: TakeResult | null) => void }) {
  const { settings, takes } = useStore();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [shown, setShown] = useState<Shown | null>(null);
  const [clickOn, setClickOn] = useState(true);
  const [headphones, setHeadphones] = useState(false);
  const history = useRef<Live[]>([]);
  const origin = useRef<number | null>(null);
  const session = useRef<{ rec: MediaRecorder; metro: Metronome | null; timers: number[]; cancelled: boolean } | null>(null);
  const targets = useMemo(() => targetsFor(piece, { saMidi: settings.saMidi, bpm, a4: settings.a4, just: settings.just }), [piece, settings.saMidi, settings.a4, settings.just, bpm]);
  const live = usePitch(stream, (f) => {
    history.current.push(f);
    if (history.current.length > 300) history.current.shift();
  });
  const streamRef = useRef<MediaStream | null>(null);
  streamRef.current = stream;
  const mine = takes.filter((t) => t.pieceId === piece.id);
  const best = bestTake(takes, piece.id);
  const gate = data.weeks.find((w) => w.gate.pieceId === piece.id)?.gate;
  const seconds = (totalBeats(piece.notes) * 60) / bpm;

  // release everything when leaving the piece
  useEffect(() => () => {
    const s = session.current;
    if (s) { s.cancelled = true; s.metro?.stop(); s.timers.forEach(clearTimeout); if (s.rec.state !== 'inactive') s.rec.stop(); }
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  const current = targets.find((t) => origin.current !== null && live.time - origin.current >= t.start && live.time - origin.current < t.start + t.dur);

  async function listen() {
    setError('');
    try {
      const s = await openMic();
      setStream(s);
      return s;
    } catch (e) {
      setError((e as Error).message);
      return null;
    }
  }

  function stopListening() {
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
  }

  /** originGuess: seconds into the recording where beat 1 falls, or null if unknown (uploads). */
  async function analyse(blob: Blob, originGuess: number | null) {
    setPhase('analysing');
    setProgress(0);
    try {
      const { data: pcm, sampleRate } = await decode(blob);
      if (pcm.length / sampleRate > 600) throw new Error('Keep recordings under 10 minutes.');
      const frames = await analyzeFramesAsync(pcm, sampleRate, setProgress);
      const first = targets.find((t) => t.midi !== null)!;
      const heard = frames.find((f, i) => f.freq && frames[i + 3]?.freq)?.t ?? 0;
      const range: [number, number] = originGuess === null ? [heard - first.start - 0.5, heard - first.start + 0.5] : [originGuess - 0.15, originGuess + 0.6];
      const result = scoreTake(targets, frames, { offsetRange: range });
      const take: Take = { id: crypto.randomUUID(), pieceId: piece.id, date: new Date().toISOString(), bpm, saMidi: settings.saMidi, origin: originGuess ?? 0, result: { ...result, offset: result.offset - (originGuess ?? 0) } };
      if (!frames.some((f) => f.freq)) throw new Error('No violin pitch was heard in that recording. Check the input device and try again.');
      let saved: Blob | null = blob;
      try { await saveAudio(take.id, blob); } catch (e) { console.error(e); saved = null; setError('The score was saved but the audio could not be stored in this browser.'); }
      update((s) => ({ takes: [...s.takes, take] }));
      setShown({ take, blob: saved ?? blob, targets });
      onResult(take.result);
    } catch (e) {
      setError(e instanceof DOMException ? 'That file could not be read as audio.' : (e as Error).message);
    } finally {
      setPhase('idle');
    }
  }

  async function record() {
    const s = stream ?? (await listen());
    if (!s) return;
    if (!window.MediaRecorder) { setError('Recording is not supported in this browser. Upload a recording instead.'); return; }
    setShown(null);
    onResult(null);
    setDock({ metro: false, ...(headphones ? {} : { drone: false }) });
    const ac = audio();
    const rec = new MediaRecorder(s);
    const chunks: Blob[] = [];
    const run = { rec, metro: null as Metronome | null, timers: [] as number[], cancelled: false };
    session.current = run;
    let startedAt = 0;
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstart = () => {
      startedAt = ac.currentTime;
      const spb = 60 / bpm;
      const talaId = piece.taal ?? (TALAS.some((t) => t.id === piece.meter) ? piece.meter! : '4/4');
      const count = piece.taal ? Math.max(4, tala(talaId).vibhags[0]) : Math.max(3, piece.bars[0]);
      const first = startedAt + 0.35;
      const t0 = first + count * spb;
      origin.current = t0;
      run.metro = startMetronome(talaId, bpm, {
        startAt: first,
        startBeat: piece.startBeat - count,
        count: clickOn ? count + Math.ceil(totalBeats(piece.notes)) : count,
      });
      setPhase('countin');
      run.timers.push(window.setTimeout(() => setPhase('recording'), (t0 - ac.currentTime) * 1000));
      run.timers.push(window.setTimeout(() => stop(), (t0 + seconds + 1.2 - ac.currentTime) * 1000));
    };
    rec.onstop = () => {
      run.metro?.stop();
      run.timers.forEach(clearTimeout);
      const guess = origin.current! - startedAt;
      origin.current = null;
      if (run.cancelled) return;
      void analyse(new Blob(chunks, { type: rec.mimeType }), guess);
    };
    rec.start();
  }

  function stop() {
    const r = session.current?.rec;
    if (r && r.state !== 'inactive') r.stop();
  }

  async function open(take: Take) {
    const blob = (await loadAudio(take.id).catch(() => undefined)) ?? null;
    const t = targetsFor(piece, { saMidi: take.saMidi, bpm: take.bpm, a4: settings.a4, just: settings.just });
    setShown({ take, blob, targets: t });
    onResult(take.result);
  }

  async function remove(take: Take) {
    if (!confirm('Delete this take and its recording? This cannot be undone.')) return;
    await deleteAudio(take.id).catch(console.error);
    update((s) => ({ takes: s.takes.filter((t) => t.id !== take.id) }));
    if (shown?.take.id === take.id) { setShown(null); onResult(null); }
  }

  const busy = phase !== 'idle';
  const r = shown?.take.result;

  return (
    <section className="panel space-y-4" aria-label="Recorder and evaluator">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Record and evaluate</h2>
        {gate && (
          <span className={`tag ${passesGate(takes, gate) ? '!bg-good !text-card' : ''}`}>
            Week gate: pitch ≥{gate.pitch}%, score ≥{gate.score}% at {gate.bpm}+ BPM{passesGate(takes, gate) ? ' — passed' : ''}
          </span>
        )}
      </div>

      <TunerReadout midi={live.midi} saMidi={settings.saMidi} a4={settings.a4} target={current?.midi == null ? undefined : current.midi - 12 * Math.log2(settings.a4 / 440)} />
      <Contour history={history} targets={targets} origin={origin} saMidi={settings.saMidi} />

      <div className="flex flex-wrap items-center gap-3">
        {phase === 'countin' || phase === 'recording' ? (
          <button className="btn btn-primary" onClick={stop}><Square size={18} /> Stop and score</button>
        ) : (
          <button className="btn btn-primary" onClick={record} disabled={busy}><Mic size={18} /> Record take ({Math.ceil(seconds)} s at {bpm} BPM)</button>
        )}
        {!busy && <button className="btn" onClick={stream ? stopListening : listen}>{stream ? 'Turn mic off' : 'Tune with mic'}</button>}
        <label className={`btn ${busy ? 'pointer-events-none opacity-45' : ''}`}>
          <Upload size={18} /> Score an audio file
          <input type="file" accept="audio/*" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { setShown(null); void analyse(f, null); } }} />
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={clickOn} onChange={(e) => setClickOn(e.target.checked)} /> Click during take</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={headphones} onChange={(e) => setHeadphones(e.target.checked)} /> I'm on headphones (keep drone)</label>
      </div>
      <p role="status" className="font-semibold">
        {phase === 'countin' && 'Count-in… start on the beat after it.'}
        {phase === 'recording' && 'Recording.'}
        {phase === 'analysing' && `Analysing… ${Math.round(progress * 100)}%`}
      </p>
      {error && <p role="alert" className="rounded-md border border-sharp p-3 text-sharp">{error}</p>}

      {shown && r && (
        <div className="space-y-4 border-t border-line pt-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="text-center">
              <div className="font-display text-7xl leading-none tabular-nums" data-testid="efficiency">{r.efficiency}</div>
              <div className="text-soft">Efficiency score</div>
            </div>
            <div className="grid min-w-64 flex-1 gap-2 sm:grid-cols-2">
              <Meter label="Pitch intonation" value={r.pitch} />
              <Meter label="Rhythm and tempo" value={r.rhythm} />
              <Meter label="Note completeness" value={r.completeness} />
              <Meter label="Note stability" value={r.stability} />
            </div>
          </div>
          {gate && !passesGate([shown.take], gate) && (
            <p className="rounded-md border border-gold p-3">
              This take does not pass the week gate yet: {[
                shown.take.bpm < gate.bpm && `tempo ${shown.take.bpm} BPM is below ${gate.bpm}`,
                r.pitch < gate.pitch && `pitch ${r.pitch}% is below ${gate.pitch}%`,
                r.efficiency < gate.score && `score ${r.efficiency}% is below ${gate.score}%`,
              ].filter(Boolean).join(', ')}.
            </p>
          )}
          <ul className="list-disc pl-5">{advice(r, shown.targets).map((a) => <li key={a}>{a}</li>)}</ul>
          {shown.blob ? <Waveform blob={shown.blob} result={r} targets={shown.targets} origin={shown.take.origin} /> : <p className="text-soft">No stored audio for this take.</p>}
          <p className="text-sm text-soft">Green notes are in tune, red are sharp, blue are flat, grey were not heard. The notation above uses the same colours.</p>
        </div>
      )}

      {mine.length > 0 && (
        <div className="border-t border-line pt-3">
          <h3 className="mb-2 text-lg">Past takes {best && <span className="text-soft">· best {best.result.efficiency}%</span>}</h3>
          <ul className="max-h-60 space-y-1 overflow-auto">
            {[...mine].reverse().map((t) => (
              <li key={t.id} className="flex items-center gap-2">
                <button className={`btn flex-1 !justify-between tabular-nums ${shown?.take.id === t.id ? '!border-accent' : ''}`} onClick={() => open(t)}>
                  <span>{new Date(t.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} · {t.bpm} BPM</span>
                  <span>pitch {t.result.pitch} · rhythm {t.result.rhythm} · <b>{t.result.efficiency}%</b></span>
                </button>
                <button className="btn" aria-label="Delete take" onClick={() => remove(t)}><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
