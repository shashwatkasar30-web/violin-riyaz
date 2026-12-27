import { Check, Lock } from 'lucide-react';
import { useEffect } from 'react';
import { data, getPiece, go, openWeek } from '../lib/app.ts';
import { passesGate, setSettings, update, useStore } from '../lib/store.ts';

export function Roadmap({ focus }: { focus?: number }) {
  const { takes, settings, custom, week } = useStore();
  const open = openWeek(takes, settings.unlockAll);
  useEffect(() => { if (focus) document.getElementById(`week-${focus}`)?.scrollIntoView({ block: 'center' }); }, [focus]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl">24-week roadmap</h1>
        <p className="mt-1 max-w-[70ch]">Each week has one gate piece. Pass it with the recorder to open the next week's songs. Lessons, ragas and exercises stay readable at any time.</p>
        <label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={settings.unlockAll} onChange={(e) => setSettings({ unlockAll: e.target.checked })} /> Open every week (skip gates)</label>
      </header>
      {data.phases.map((ph) => (
        <section key={ph.phase} className="grid gap-4 lg:grid-cols-[15rem_1fr]">
          <div>
            <h2 className="text-2xl">Phase {ph.phase}</h2>
            <p className="font-semibold">{ph.name}</p>
            <p className="text-soft">Weeks {ph.weeks}. {ph.outcome}</p>
          </div>
          <ol className="divide-y divide-line rounded-lg border border-line bg-card">
            {data.weeks.filter((w) => w.phase === ph.phase).map((w) => {
              const passed = passesGate(takes, w.gate);
              const locked = w.week > open;
              const songs = w.segments.find((s) => s.block === 'Song')!.pieceIds;
              return (
                <li key={w.week} id={`week-${w.week}`} className={`grid gap-2 p-4 md:grid-cols-[3rem_1fr_14rem] ${focus === w.week || week === w.week ? 'bg-sunk' : ''}`}>
                  <div className={`flex size-11 items-center justify-center rounded-full border-2 font-display text-xl ${passed ? 'border-good bg-good text-card' : locked ? 'border-line text-soft' : 'border-gold'}`}>
                    {passed ? <Check aria-label="passed" /> : locked ? <Lock size={18} aria-label="locked" /> : w.week}
                  </div>
                  <div>
                    <h3 className="text-xl">Week {w.week}: {w.title}</h3>
                    <p>{w.goal}</p>
                    <p className="mt-1 text-sm text-soft">Songs: {songs.map((id, i) => <span key={id}>{i > 0 && ', '}<a className="underline" href={`#/lesson/${id}`}>{getPiece(id, custom)!.title}</a></span>)}</p>
                    <p className="text-sm text-soft">{w.suzuki}</p>
                  </div>
                  <div className="text-sm">
                    <p>Gate: <a className="underline" href={`#/lesson/${w.gate.pieceId}`}>{getPiece(w.gate.pieceId, custom)!.title}</a></p>
                    <p className="text-soft">pitch ≥{w.gate.pitch}% · score ≥{w.gate.score}% · {w.gate.bpm} BPM</p>
                    <button className="btn mt-2" onClick={() => { update(() => ({ week: w.week })); go('/'); }}>Practise week {w.week}</button>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
