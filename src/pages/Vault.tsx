import { Lock } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_LABEL, data, getPiece, isLocked } from '../lib/app.ts';
import { PITCH_NAMES } from '../lib/notation.ts';
import { bestTake, update, useStore } from '../lib/store.ts';

export function Vault() {
  const { takes, custom, settings, checks } = useStore();
  const [cat, setCat] = useState('all');
  const [week, setWeek] = useState(0);
  const [q, setQ] = useState('');
  const rows = data.pieces
    .map((p) => getPiece(p.id, custom)!)
    .filter((p) => (cat === 'all' || p.category === cat) && (!week || p.week === week) && p.title.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.week - b.week || a.title.localeCompare(b.title, undefined, { numeric: true }));
  const keyOf = (p: (typeof rows)[number]) => p.scale ?? (p.mode === 'western' ? `${p.key} ${p.key?.endsWith('m') ? '' : 'major'}` : `Sargam, Sa = ${PITCH_NAMES[settings.saMidi % 12]}`);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl">Repertoire vault</h1>
        <p className="mt-1">{data.pieces.length} pieces, each tagged by week, key or raga, and your best score.</p>
      </header>
      <div className="flex flex-wrap gap-2">
        <input className="field" type="search" placeholder="Search titles" aria-label="Search titles" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field" aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {Object.entries(CATEGORY_LABEL).filter(([k]) => k !== 'reading').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="field" aria-label="Week" value={week} onChange={(e) => setWeek(Number(e.target.value))}>
          <option value={0}>All weeks</option>
          {data.weeks.map((w) => <option key={w.week} value={w.week}>Week {w.week}</option>)}
        </select>
        <span className="self-center text-soft">{rows.length} shown</span>
      </div>
      <div className="overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full text-left">
          <thead className="bg-sunk"><tr><th className="p-3">Week</th><th className="p-3">Piece</th><th className="p-3">Type</th><th className="p-3">Key or raga</th><th className="p-3 text-right">Best</th></tr></thead>
          <tbody>
            {rows.map((p) => {
              const b = bestTake(takes, p.id);
              return (
                <tr key={p.id} className="border-t border-line hover:bg-sunk">
                  <td className="px-3 py-2 tabular-nums">{p.week}</td>
                  <td className="px-3 py-2"><a className="underline decoration-line underline-offset-4 hover:decoration-accent" href={`#/lesson/${p.id}`}>{p.title}</a>
                    {isLocked(p, takes, settings.unlockAll) && <Lock size={14} className="ml-2 inline" aria-label="locked" />}
                    {p.slot && <span className="tag ml-2">{custom[p.id] ? 'your notation' : 'prep study'}</span>}</td>
                  <td className="px-3 py-2">{CATEGORY_LABEL[p.category]}</td>
                  <td className="px-3 py-2">{keyOf(p)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{b ? `${b.result.efficiency}%` : '–'}</td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={5} className="p-4">Nothing matches. Clear the search or pick another week.</td></tr>}
          </tbody>
        </table>
      </div>
      <section>
        <h2 className="text-3xl">Suzuki Violin School, Books 1–4</h2>
        <p className="max-w-[70ch] text-soft">Play these from your own books and tick them off. Editions differ slightly in order. Twinkle, Lightly Row, Aunt Rhody and Minuet 3 are also in the table above with scoring.</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((book) => (
            <fieldset key={book} className="panel">
              <legend className="font-display text-xl">Book {book}</legend>
              {data.suzuki.filter((s) => s.book === book).map((s) => {
                const id = `suzuki:${s.title}:${book}`;
                return (
                  <label key={id} className="flex items-start gap-2 py-1">
                    <input type="checkbox" className="mt-1.5" checked={checks.includes(id)} onChange={() => update((st) => ({ checks: st.checks.includes(id) ? st.checks.filter((c) => c !== id) : [...st.checks, id] }))} />
                    <span>{s.title} <span className="text-sm text-soft">wk {s.week}</span></span>
                  </label>
                );
              })}
            </fieldset>
          ))}
        </div>
      </section>
    </div>
  );
}
