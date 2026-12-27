import { useState } from 'react';
import { data, getPiece } from '../lib/app.ts';
import { PITCH_NAMES } from '../lib/notation.ts';
import { bestTake, passesGate, saveError, setSettings, update, useStore, type State, type Take } from '../lib/store.ts';

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** The five skills, 0-100, or null while there is no evidence yet. */
function skills(takes: Take[], drills: State['drills'], checks: string[]) {
  const recent = takes.slice(-15);
  const cards = Object.values(drills).reduce((a, d) => ({ r: a.r + d.right, t: a.t + d.total }), { r: 0, t: 0 });
  const technique = data.pieces.filter((p) => p.category === 'bowing' || p.category === 'carnatic' || p.category === 'tone');
  const techBest = technique.flatMap((p) => { const b = bestTake(takes, p.id); return b ? [b.result.efficiency] : []; });
  const rep = data.pieces.filter((p) => p.category === 'song' || p.category === 'raga' || p.category === 'western');
  const passed = rep.filter((p) => (bestTake(takes, p.id)?.result.efficiency ?? 0) >= 80).length + checks.filter((c) => c.startsWith('suzuki:')).length;
  return [
    { name: 'Intonation', value: mean(recent.map((t) => t.result.pitch)), basis: 'average pitch score, last 15 takes' },
    { name: 'Rhythm and timing', value: mean(recent.map((t) => t.result.rhythm)), basis: 'average rhythm score, last 15 takes' },
    // accuracy only counts fully once 100 cards have been answered
    { name: 'Sight-reading', value: cards.t ? (cards.r / cards.t) * 100 * Math.min(1, cards.t / 100) : null, basis: `${cards.t} flashcards, full weight at 100` },
    { name: 'Bowing and gamak', value: mean(techBest), basis: `best scores on ${techBest.length} technique pieces` },
    { name: 'Repertoire', value: takes.length || passed ? Math.min(100, (passed / 40) * 100) : null, basis: `${passed} pieces at 80% or ticked, target 40` },
  ];
}

function Radar({ items }: { items: { name: string; value: number | null }[] }) {
  const pt = (i: number, r: number) => {
    const a = (Math.PI * 2 * i) / items.length - Math.PI / 2;
    return [200 + Math.cos(a) * r, 160 + Math.sin(a) * r];
  };
  const poly = (r: (i: number) => number) => items.map((_, i) => pt(i, r(i)).join(',')).join(' ');
  return (
    <svg viewBox="-45 0 490 320" className="w-full max-w-xl" role="img" aria-label={`Skill radar: ${items.map((s) => `${s.name} ${s.value === null ? 'no data' : Math.round(s.value)}`).join(', ')}`}>
      {[25, 50, 75, 100].map((g) => <polygon key={g} points={poly(() => g * 1.15)} fill="none" stroke="var(--line)" />)}
      {items.map((_, i) => { const [x, y] = pt(i, 115); return <line key={i} x1="200" y1="160" x2={x} y2={y} stroke="var(--line)" />; })}
      <polygon points={poly((i) => (items[i].value ?? 0) * 1.15)} fill="var(--accent)" fillOpacity="0.22" stroke="var(--accent)" strokeWidth="2.5" />
      {items.map((s, i) => {
        const [x, y] = pt(i, 133);
        return (
          <text key={s.name} x={x} y={y} fontSize="12" fill="var(--ink)" textAnchor={Math.abs(x - 200) < 20 ? 'middle' : x > 200 ? 'start' : 'end'}>
            {s.name}<tspan x={x} dy="14" fontWeight="700">{s.value === null ? '–' : Math.round(s.value)}</tspan>
          </text>
        );
      })}
    </svg>
  );
}

function Trend({ takes }: { takes: Take[] }) {
  if (takes.length < 2) return <p className="text-soft">Record at least two takes to see a trend.</p>;
  const last = takes.slice(-40);
  const line = (k: 'efficiency' | 'pitch' | 'rhythm') => last.map((t, i) => `${30 + (i / (last.length - 1)) * 560},${170 - t.result[k] * 1.5}`).join(' ');
  return (
    <figure>
      <svg viewBox="0 0 600 190" className="w-full" role="img" aria-label="Scores over your recent takes">
        {[0, 50, 80, 100].map((v) => <g key={v}><line x1="30" x2="590" y1={170 - v * 1.5} y2={170 - v * 1.5} stroke="var(--line)" /><text x="2" y={174 - v * 1.5} fontSize="11" fill="var(--soft)">{v}</text></g>)}
        <polyline points={line('pitch')} fill="none" stroke="var(--violet)" strokeWidth="1.5" strokeDasharray="5 4" />
        <polyline points={line('rhythm')} fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={line('efficiency')} fill="none" stroke="var(--accent)" strokeWidth="3" />
      </svg>
      <figcaption className="text-sm text-soft">Solid: efficiency. Dashed: pitch. Dotted: rhythm. Oldest take on the left.</figcaption>
    </figure>
  );
}

export function Analytics() {
  const state = useStore();
  const { takes, drills, checks, practice, settings } = state;
  const [message, setMessage] = useState('');
  const s = skills(takes, drills, checks);
  const days = Object.entries(practice).filter(([, v]) => v.length);
  const minutes = days.reduce((a, [, keys]) => a + keys.reduce((m, k) => { const [w, i] = k.split(':').map(Number); return m + (data.weeks[w - 1]?.segments[i]?.minutes ?? 0); }, 0), 0);
  const gates = data.weeks.filter((w) => passesGate(takes, w.gate)).length;
  const bests = [...new Set(takes.map((t) => t.pieceId))].map((id) => ({ id, best: bestTake(takes, id)!, count: takes.filter((t) => t.pieceId === id).length }));

  const exportProgress = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    a.download = 'violin-mastery-progress.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Mastery analytics</h1>
      {saveError && <p role="alert" className="rounded-md border border-sharp p-3 text-sharp">{saveError}</p>}
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="panel"><h2 className="text-2xl">Skill radar</h2><Radar items={s} />
          <ul className="text-sm text-soft">{s.map((x) => <li key={x.name}><b>{x.name}</b>: {x.basis}</li>)}</ul>
        </section>
        <section className="panel space-y-3">
          <h2 className="text-2xl">So far</h2>
          <dl className="grid grid-cols-2 gap-3">
            {[['Gates passed', `${gates} / 24`], ['Takes recorded', takes.length], ['Days practised', days.length], ['Minutes ticked off', minutes]].map(([k, v]) => <div key={k}><dt className="text-soft">{k}</dt><dd className="font-display text-4xl tabular-nums">{v}</dd></div>)}
          </dl>
          <Trend takes={takes} />
        </section>
      </div>
      <section>
        <h2 className="text-3xl">Personal bests</h2>
        {!bests.length ? <p>No takes yet. Open <a className="underline" href="#/">today's practice</a> and record the gate piece.</p> : (
          <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-card">
            {bests.sort((a, b) => b.best.result.efficiency - a.best.result.efficiency).map(({ id, best, count }) => (
              <li key={id} className="flex flex-wrap justify-between gap-2 px-3 py-2"><a className="underline" href={`#/lesson/${id}`}>{getPiece(id, state.custom)?.title ?? id}</a><span className="tabular-nums">{count} take{count > 1 ? 's' : ''} · best <b>{best.result.efficiency}%</b> at {best.bpm} BPM</span></li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel space-y-3">
        <h2 className="text-2xl">Tuning and data</h2>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2">A4 <input className="field w-24" type="number" min={415} max={466} value={settings.a4} onChange={(e) => { const v = Number(e.target.value); if (v >= 400 && v <= 480) setSettings({ a4: v }); }} /> Hz</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={settings.just} onChange={(e) => setSettings({ just: e.target.checked })} /> Score sargam pieces in just intonation (relative to Sa = {PITCH_NAMES[settings.saMidi % 12]})</label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={exportProgress}>Export progress</button>
          <label className="btn">Import progress
            <input type="file" accept="application/json" className="sr-only" onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              try {
                const next = JSON.parse(await f.text()) as State;
                if (!Array.isArray(next.takes) || !next.settings) throw new Error('shape');
                if (confirm('Replace your current progress with this file?')) { update(() => next); setMessage('Progress imported.'); }
              } catch { setMessage('That file is not a Violin Mastery progress export.'); }
            }} />
          </label>
        </div>
        <p role="status">{message}</p>
        <p className="text-sm text-soft">Progress lives in this browser on this computer; recordings are stored beside it and are not part of the export. Always open the app at the same address.</p>
      </section>
    </div>
  );
}
