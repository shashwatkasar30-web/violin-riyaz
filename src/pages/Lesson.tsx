import { Lock, Maximize2, Minus, Play, Plus, Square, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Recorder, markNotes } from '../components/Recorder.tsx';
import { Sargam } from '../components/Sargam.tsx';
import { Staff } from '../components/Staff.tsx';
import { playTargets } from '../lib/audio.ts';
import { CATEGORY_LABEL, HAS_SCANS, data, getPiece, isLocked, tonicFor } from '../lib/app.ts';
import { PITCH_NAMES, parseUserNotation } from '../lib/notation.ts';
import { targetsFor, type TakeResult } from '../lib/score.ts';
import { setSettings, update, useStore } from '../lib/store.ts';
import type { Piece } from '../lib/types.ts';

type View = 'both' | 'staff' | 'sargam';

function CustomNotation({ piece }: { piece: Piece }) {
  const { custom } = useStore();
  const mine = custom[piece.id];
  const [mode, setMode] = useState<'sargam' | 'western'>(mine?.mode ?? piece.mode);
  const [text, setText] = useState(mine?.text ?? '');
  const [error, setError] = useState('');
  return (
    <details className="panel" open={!mine}>
      <summary className="cursor-pointer font-display text-xl">Your notation for “{piece.slot!.wanted}” ({piece.slot!.artist})</summary>
      <div className="mt-3 space-y-3">
        <p>Type the notes from sheet music you own. They replace the preparation study, appear on the staff and are scored.</p>
        <div className="flex gap-2">
          {(['sargam', 'western'] as const).map((m) => <button key={m} className={`btn ${mode === m ? 'btn-on' : ''}`} aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'sargam' ? 'Sargam' : 'Note names'}</button>)}
        </div>
        <p className="text-sm text-soft">
          {mode === 'sargam'
            ? "One token per beat. S r R g G m M P d D n N, ' for upper octave, , for lower, - to hold. Example: SR G - PG  R:2"
            : 'Note, octave, then :beats. R is a rest, ( ) slur, ~ vibrato. Example: D4 (F#4:0.5 A4:0.5) B4:2 R'}
        </p>
        <textarea className="field h-32 w-full py-2 font-mono" value={text} onChange={(e) => setText(e.target.value)} aria-label="Notation text" />
        {error && <p role="alert" className="text-sharp">{error}</p>}
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => {
            try {
              const notes = parseUserNotation(mode, text);
              update((s) => ({ custom: { ...s.custom, [piece.id]: { notes, text, mode } } }));
              setError('');
            } catch (e) { setError((e as Error).message); }
          }}>Use my notation</button>
          {mine && <button className="btn" onClick={() => update((s) => { const c = { ...s.custom }; delete c[piece.id]; return { custom: c }; })}>Back to preparation study</button>}
        </div>
      </div>
    </details>
  );
}

function Notation({ piece, view, saMidi, names, marks, script, big }: {
  piece: Piece; view: View; saMidi: number; names: 'off' | 'western' | 'sargam'; marks?: Record<number, string>; script: 'deva' | 'latin'; big?: number;
}) {
  const sa = tonicFor(piece, saMidi);
  return (
    <div className="space-y-3">
      {view !== 'sargam' && <Staff piece={piece} saMidi={saMidi} names={names} marks={marks} scale={big ?? 1.25} />}
      {view !== 'staff' && <Sargam piece={piece} saMidi={sa} marks={marks} script={script} size={big && big > 1.6 ? 'text-4xl' : 'text-2xl'} />}
    </div>
  );
}

function Stand({ children, onClose, zoom, setZoom, title }: { children: React.ReactNode; onClose: () => void; zoom: number; setZoom: (z: number) => void; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    void ref.current?.requestFullscreen?.().catch(() => { /* the overlay still covers the window */ });
    let lock: { release(): Promise<void> } | undefined;
    void (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => {});
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const change = () => { if (!document.fullscreenElement) onClose(); };
    addEventListener('keydown', key);
    document.addEventListener('fullscreenchange', change);
    return () => {
      removeEventListener('keydown', key);
      document.removeEventListener('fullscreenchange', change);
      void lock?.release();
      if (document.fullscreenElement) void document.exitFullscreen();
    };
    // eslint-disable-next-line
  }, []);
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Music stand" className="fixed inset-0 z-50 overflow-auto bg-[oklch(0.98_0.016_90)] p-4 text-[oklch(0.18_0.03_300)]">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-[oklch(0.98_0.016_90)] pb-2">
        <h2 className="text-2xl">{title}</h2>
        <div className="flex gap-2 text-ink">
          <button className="btn" aria-label="Smaller notes" onClick={() => setZoom(Math.max(1.2, zoom - 0.25))}><Minus size={18} /></button>
          <button className="btn" aria-label="Bigger notes" onClick={() => setZoom(Math.min(3.2, zoom + 0.25))}><Plus size={18} /></button>
          <button className="btn" onClick={onClose}><X size={18} /> Close (Esc)</button>
        </div>
      </div>
      {children}
    </div>
  );
}

export function Lesson({ id }: { id: string }) {
  const { settings, custom, takes } = useStore();
  const piece = useMemo(() => getPiece(id, custom), [id, custom]);
  const [view, setView] = useState<View>('both');
  const [script, setScript] = useState<'deva' | 'latin'>('deva');
  // a gate piece opens at its gate tempo so a good take can count
  const [bpm, setBpm] = useState(data.weeks.find((w) => w.gate.pieceId === id)?.gate.bpm ?? piece?.bpm ?? 60);
  const [result, setResult] = useState<TakeResult | null>(null);
  const [stand, setStand] = useState(false);
  const [zoom, setZoom] = useState(1.9);
  const [playing, setPlaying] = useState<{ stop(): void } | null>(null);
  const marks = useMemo(() => (piece ? markNotes(result, piece) : undefined), [result, piece]);
  useEffect(() => () => playing?.stop(), [playing]);
  // a result only belongs to the notation it was recorded against
  useEffect(() => setResult(null), [piece]);

  if (!piece) return <p className="panel">That piece does not exist. <a className="underline" href="#/vault">Open the repertoire vault.</a></p>;
  const raga = data.ragas.find((r) => r.id === piece.ragaId);

  if (isLocked(piece, takes, settings.unlockAll)) {
    const gate = data.weeks[piece.week - 2]?.gate;
    return (
      <div className="panel max-w-2xl space-y-3">
        <h1 className="flex items-center gap-2 text-3xl"><Lock /> {piece.title} opens in week {piece.week}</h1>
        {gate && <p>Pass the earlier week gates first. The one just before it: <a className="underline" href={`#/lesson/${gate.pieceId}`}>{getPiece(gate.pieceId, custom)?.title}</a>, pitch ≥{gate.pitch}% and score ≥{gate.score}% at {gate.bpm} BPM.</p>}
        <button className="btn" onClick={() => setSettings({ unlockAll: true })}>Unlock all repertoire anyway</button>
      </div>
    );
  }

  const play = () => {
    if (playing) { setPlaying(null); return; }
    const p = playTargets(targetsFor(piece, { saMidi: settings.saMidi, bpm, a4: settings.a4, just: settings.just }));
    setPlaying(p);
    setTimeout(() => setPlaying((cur) => (cur === p ? null : cur)), (p.duration + 0.3) * 1000);
  };

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex" role="group" aria-label="Notation view">
        {(['both', 'staff', 'sargam'] as const).map((v) => <button key={v} className={`btn !rounded-none first:!rounded-l-md last:!rounded-r-md ${view === v ? 'btn-on' : ''}`} aria-pressed={view === v} onClick={() => setView(v)}>{v === 'both' ? 'Staff + Sargam' : v === 'staff' ? 'Staff' : 'Sargam'}</button>)}
      </div>
      <label className="flex items-center gap-1">Note names
        <select className="field" value={settings.noteNames} onChange={(e) => setSettings({ noteNames: e.target.value as 'off' })}>
          <option value="off">Off</option><option value="western">C D E</option><option value="sargam">Sa Re Ga</option>
        </select>
      </label>
      <select className="field" aria-label="Sargam script" value={script} onChange={(e) => setScript(e.target.value as 'deva')}>
        <option value="deva">देवनागरी</option><option value="latin">Latin sargam</option>
      </select>
    </div>
  );

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <p className="flex flex-wrap gap-2">
          <span className="tag">{CATEGORY_LABEL[piece.category]}</span>
          <a className="tag underline" href={`#/roadmap/${piece.week}`}>Week {piece.week}</a>
          {piece.taal && <span className="tag">{piece.taal}</span>}
          <span className="tag">{piece.scale ?? (piece.mode === 'western' ? `Key ${piece.key}` : `Sa = ${PITCH_NAMES[settings.saMidi % 12]}`)}</span>
        </p>
        <h1 className="text-4xl">{piece.title}</h1>
        <p className="max-w-[70ch]">{piece.tip}</p>
        {raga && <p className="text-soft">Aroha <b>{raga.aroha}</b> · Avroha <b>{raga.avroha}</b> · Pakad <b>{raga.pakad}</b></p>}
        {raga?.note && <p className="text-soft">{raga.note}</p>}
        <p className="text-sm text-soft">Source: {piece.source}{HAS_SCANS && piece.tantuPage && <> · <a className="underline" href={`#/notebook/${piece.tantuPage}`}>see the notebook page</a></>}</p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        {controls}
        <label className="flex items-center gap-2 tabular-nums">Tempo
          <input type="range" min={30} max={160} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="accent-[var(--violet)]" />
          <b className="w-20">{bpm} BPM</b>
        </label>
        <button className="btn" onClick={play}>{playing ? <><Square size={18} /> Stop</> : <><Play size={18} /> Hear it</>}</button>
        <button className="btn" onClick={() => setStand(true)}><Maximize2 size={18} /> Music stand</button>
      </div>

      <Notation piece={piece} view={view} saMidi={settings.saMidi} names={settings.noteNames} marks={marks} script={script} />
      {piece.slot && <CustomNotation key={piece.id} piece={getPiece(id, {})!} />}
      <Recorder key={`${piece.id}:${piece.notes.length}`} piece={piece} bpm={bpm} onResult={setResult} />

      {stand && (
        <Stand title={`${piece.title} · ${bpm} BPM`} onClose={() => setStand(false)} zoom={zoom} setZoom={setZoom}>
          <div className="mb-3 text-ink">{controls}</div>
          <Notation piece={piece} view={view} saMidi={settings.saMidi} names={settings.noteNames} script={script} big={zoom} />
        </Stand>
      )}
    </div>
  );
}
