// Tanpura and metronome, always mounted so they keep sounding while you move between pages.
import { Drum, Music4, Pause, Play, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { startMetronome, startTanpura, type Drone, type DroneFirst, type Metronome } from '../lib/audio.ts';
import { PITCH_NAMES } from '../lib/notation.ts';
import { setSettings, useStore } from '../lib/store.ts';
import { TALAS, tala } from '../lib/talas.ts';

// small external store so the recorder can silence the dock before a take
let on = { drone: false, metro: false };
const subs = new Set<() => void>();
export function setDock(patch: Partial<typeof on>) {
  on = { ...on, ...patch };
  subs.forEach((s) => s());
}
const useDock = () => useSyncExternalStore((s) => { subs.add(s); return () => subs.delete(s); }, () => on);

export function Dock() {
  const { settings } = useStore();
  const { drone, metro } = useDock();
  const [first, setFirst] = useState<DroneFirst>('Pa');
  const [volume, setVolume] = useState(0.5);
  const [talaId, setTala] = useState('teentaal');
  const [bpm, setBpm] = useState(70);
  const [beat, setBeat] = useState(-1);
  const [open, setOpen] = useState(false);
  // on phones the settings fold away so the music keeps the screen
  const extra = open ? 'contents' : 'hidden md:contents';
  const handle = useRef<Drone | null>(null);

  useEffect(() => {
    if (!drone) return;
    handle.current = startTanpura(settings.saMidi, first, settings.a4, volume);
    return () => { handle.current?.stop(); handle.current = null; };
    // volume is applied live below
    // eslint-disable-next-line
  }, [drone, settings.saMidi, settings.a4, first]);
  useEffect(() => handle.current?.setVolume(volume), [volume]);

  useEffect(() => {
    if (!metro) return;
    const m: Metronome = startMetronome(talaId, bpm, { onBeat: setBeat });
    return () => { m.stop(); setBeat(-1); };
  }, [metro, talaId, bpm]);

  const t = tala(talaId);
  let at = 0;
  const groups = t.vibhags.map((n, v) => { const g = { start: at, n, mark: t.marks[v] }; at += n; return g; });

  return (
    <div className="sticky bottom-0 z-20 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line bg-sunk px-4 py-2">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tanpura drone">
        <button className={`btn ${drone ? 'btn-on' : ''}`} aria-pressed={drone} onClick={() => setDock({ drone: !drone })}>
          <Music4 size={18} /> Tanpura {drone ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <div className={extra}>
        <label className="flex items-center gap-1 text-sm">Sa
          <select className="field" value={settings.saMidi} onChange={(e) => setSettings({ saMidi: Number(e.target.value) })}>
            {Array.from({ length: 12 }, (_, i) => 60 + i).map((m) => <option key={m} value={m}>{PITCH_NAMES[m % 12]}</option>)}
          </select>
        </label>
        <select className="field" aria-label="First string" value={first} onChange={(e) => setFirst(e.target.value as DroneFirst)}>
          <option value="Pa">Sa–Pa</option><option value="Ma">Sa–Ma</option><option value="Ni">Sa–Ni</option>
        </select>
        <input type="range" aria-label="Drone volume" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-24 accent-[var(--violet)]" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Metronome">
        <button className={`btn ${metro ? 'btn-on' : ''}`} aria-pressed={metro} onClick={() => setDock({ metro: !metro })}>
          <Drum size={18} /> Metronome {metro ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <div className={extra}>
        <select className="field" aria-label="Time signature or tala" value={talaId} onChange={(e) => setTala(e.target.value)}>
          {(['Western', 'Hindustani', 'Carnatic'] as const).map((g) => (
            <optgroup key={g} label={g}>{TALAS.filter((x) => x.group === g).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm tabular-nums">
          <input type="range" min={30} max={200} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-28 accent-[var(--violet)]" />
          <span className="w-16">{bpm} BPM</span>
        </label>
        </div>
      </div>

      <button className="btn md:!hidden" aria-expanded={open} onClick={() => setOpen(!open)}><SlidersHorizontal size={18} /> {open ? 'Fewer' : 'Settings'}</button>

      {metro && (
        <ol className="flex flex-wrap gap-3" aria-label="Beat indicator">
          {groups.map((g) => (
            <li key={g.start} className="flex items-end gap-1">
              {Array.from({ length: g.n }, (_, k) => {
                const b = g.start + k;
                return (
                  <span key={b} className="flex min-w-6 flex-col items-center text-xs">
                    {k === 0 && t.group === 'Hindustani' ? <b>{g.mark}</b> : <b>&nbsp;</b>}
                    <span className={`h-5 w-5 rounded-full border ${b === beat ? (b === 0 ? 'bg-accent border-accent' : 'bg-gold border-gold') : k === 0 ? 'border-ink' : 'border-line'}`} />
                    {t.bols ? <span className={b === beat ? 'font-bold' : 'text-soft'}>{t.bols[b]}</span> : <span className="text-soft">{b + 1}</span>}
                  </span>
                );
              })}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
