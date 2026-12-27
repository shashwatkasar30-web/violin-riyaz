import { Check, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { data, getPiece, openWeek } from '../lib/app.ts';
import { bestTake, passesGate, today, update, useStore } from '../lib/store.ts';

function SegmentTimer({ minutes, onDone }: { minutes: number; onDone: () => void }) {
  const [left, setLeft] = useState(minutes * 60);
  const [end, setEnd] = useState<number | null>(null);
  useEffect(() => {
    if (end === null) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) { setEnd(null); onDone(); }
    }, 500);
    return () => clearInterval(t);
  }, [end, onDone]);
  return (
    <button className="btn tabular-nums" aria-label={end ? 'Pause timer' : 'Start timer'} onClick={() => setEnd(end ? null : Date.now() + (left || minutes * 60) * 1000)}>
      {end ? <Pause size={16} /> : <Play size={16} />} {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
    </button>
  );
}

export function Today() {
  const { week, practice, takes, settings, custom, checks } = useStore();
  const w = data.weeks[week - 1];
  const done = practice[today()] ?? [];
  const open = openWeek(takes, settings.unlockAll);
  const passed = passesGate(takes, w.gate);
  const gatePiece = getPiece(w.gate.pieceId, custom)!;
  const gateBest = bestTake(takes, w.gate.pieceId);
  const total = w.segments.reduce((a, s) => a + s.minutes, 0);
  const minutesDone = w.segments.reduce((a, s, i) => a + (done.includes(`${week}:${i}`) ? s.minutes : 0), 0);

  const toggle = (key: string, force?: boolean) => update((s) => {
    const list = s.practice[today()] ?? [];
    const has = list.includes(key);
    const next = (force ?? !has) ? (has ? list : [...list, key]) : list.filter((k) => k !== key);
    return { practice: { ...s.practice, [today()]: next } };
  });

  return (
    <div className="space-y-6">
      {/* the 24 weeks drawn as stops along a string */}
      <nav aria-label="Weeks" className="overflow-x-auto py-1">
        <ol className="relative flex min-w-[46rem] justify-between before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:bg-ink/40">
          {data.weeks.map((x) => {
            const ok = passesGate(takes, x.gate);
            return (
              <li key={x.week} className="relative">
                <button
                  aria-current={x.week === week ? 'step' : undefined}
                  title={`Week ${x.week}: ${x.title}`}
                  onClick={() => update(() => ({ week: x.week }))}
                  className={`flex size-7 cursor-pointer items-center justify-center rounded-full border-2 text-xs font-bold tabular-nums transition-transform hover:scale-110 ${x.week === week ? 'scale-125 border-accent bg-accent text-accent-ink' : ok ? 'border-good bg-good text-card' : x.week <= open ? 'border-gold bg-card' : 'border-line bg-paper text-soft'}`}
                >{x.week}</button>
              </li>
            );
          })}
        </ol>
      </nav>

      <header className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="font-semibold text-accent">Week {w.week} of 24 · Phase {w.phase}: {data.phases[w.phase - 1].name}</p>
          <h1 className="mt-1 text-5xl">{w.title}</h1>
          <p className="mt-2 max-w-[60ch] text-lg">{w.goal}</p>
          <p className="mt-2 max-w-[60ch] text-soft">Checkpoint: {w.checkpoint}</p>
          <a className="btn mt-3" href="#/tuner">First, tune your violin (A, D, G, E)</a>
          <label className="mt-2 flex items-center gap-2">
            <input type="checkbox" checked={checks.includes(`w${w.week}`)} onChange={() => update((s) => ({ checks: s.checks.includes(`w${w.week}`) ? s.checks.filter((c) => c !== `w${w.week}`) : [...s.checks, `w${w.week}`] }))} />
            Checkpoint met
          </label>
        </div>
        <div className="rounded-lg border-2 border-gold bg-card p-5">
          <h2 className="text-xl">{passed ? 'Gate passed' : 'Efficiency gate'}</h2>
          <p className="mt-1">{gatePiece.title}</p>
          <p className="text-soft">Pitch ≥{w.gate.pitch}% and score ≥{w.gate.score}% at {w.gate.bpm} BPM or faster</p>
          <p className="mt-2 font-display text-4xl tabular-nums">{gateBest ? `${gateBest.result.efficiency}%` : 'No take yet'}</p>
          {gateBest && <p className="text-sm text-soft">best take: pitch {gateBest.result.pitch}% at {gateBest.bpm} BPM</p>}
          <a className="btn btn-primary mt-3" href={`#/lesson/${gatePiece.id}`}>{passed ? 'Practise again' : 'Record the gate take'} <ChevronRight size={18} /></a>
        </div>
      </header>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-3xl">Today's practice</h2>
          <p className="tabular-nums">{minutesDone} of {total} minutes done</p>
        </div>
        <ol className="space-y-3">
          {w.segments.map((s, i) => {
            const key = `${week}:${i}`;
            const isDone = done.includes(key);
            return (
              <li key={`${week}-${i}`} className={`panel grid gap-4 md:grid-cols-[14rem_1fr_auto] md:items-start ${isDone ? 'opacity-70' : ''}`}>
                <div>
                  <h3 className="text-xl">{i + 1}. {s.block}</h3>
                  <p className="text-soft">{s.minutes} minutes</p>
                </div>
                <div>
                  <p>{s.focus}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {s.block === 'Sight Reading' && <li><a className="btn" href={`#/reading/${w.readingModule}`}>Module {w.readingModule}: {data.reading[w.readingModule - 1].title}</a></li>}
                    {s.pieceIds.map((id) => {
                      const p = getPiece(id, custom)!;
                      const b = bestTake(takes, id);
                      return <li key={id}><a className="btn !h-auto py-1 text-left" href={`#/lesson/${id}`}>{p.title}{b && <span className="tag">{b.result.efficiency}%</span>}</a></li>;
                    })}
                  </ul>
                </div>
                <div className="flex gap-2">
                  <SegmentTimer minutes={s.minutes} onDone={() => toggle(key, true)} />
                  <button className={`btn ${isDone ? 'btn-on' : ''}`} aria-pressed={isDone} onClick={() => toggle(key)}><Check size={16} /> Done</button>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-soft">Suzuki this week: {w.suzuki}</p>
      </section>
    </div>
  );
}
