// The Tantu Lipi library: ragas, thaats and the scanned notebook itself.
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Swara } from '../components/Sargam.tsx';
import { HAS_SCANS, data, go } from '../lib/app.ts';
import { parseSargam } from '../lib/notation.ts';

const PAGES = 141;
const pageSrc = (n: number) => `/tantu/p${String(n).padStart(3, '0')}.jpg`;

const Line = ({ text }: { text: string }) => (
  <span className="inline-flex flex-wrap gap-x-2">{parseSargam(text).map((n, i) => (n.n === null ? null : <Swara key={i} semi={n.n} />))}</span>
);

export function Ragas({ id }: { id?: string }) {
  const raga = data.ragas.find((r) => r.id === id) ?? data.ragas[0];
  const pieces = data.pieces.filter((p) => p.ragaId === raga.id);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl">Tantu Lipi ragas</h1>
        <p className="mt-1 max-w-[70ch]">All 31 ragas of Kirti Vyas's notebook, in its order. {HAS_SCANS ? <a className="underline" href="#/notebook/1">Read the whole notebook</a> : <a className="underline" href="#/notebook/1">The ten thaats</a>}.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[15rem_1fr]">
        <ol className="max-h-[70vh] overflow-auto rounded-lg border border-line bg-card">
          {data.ragas.map((r) => (
            <li key={r.id}>
              <a href={`#/ragas/${r.id}`} aria-current={r.id === raga.id ? 'page' : undefined} className={`flex justify-between gap-2 px-3 py-2 hover:bg-sunk ${r.id === raga.id ? 'bg-sunk font-bold' : ''}`}>
                <span>{r.name}</span><span lang="hi" className="text-soft">{r.hindi}</span>
              </a>
            </li>
          ))}
        </ol>
        <article className="space-y-4">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-4xl">Raga {raga.name} <span lang="hi">{raga.hindi}</span></h2>
            <span className="tag">{raga.thaat} thaat</span>
            <span className="tag">notebook pages {raga.pages[0]}–{raga.pages[1]}</span>
            {raga.bookYear && <span className="tag">{raga.bookYear}</span>}
          </div>
          <dl className="sheet space-y-2 text-2xl" lang="hi">
            {([['आरोह · Aroha', raga.aroha], ['अवरोह · Avroha', raga.avroha], ['पकड़ · Pakad', raga.pakad]] as const).map(([k, v]) => (
              <div key={k} className="grid gap-2 md:grid-cols-[12rem_1fr] md:items-center"><dt className="text-lg opacity-70">{k}</dt><dd><Line text={v} /></dd></div>
            ))}
          </dl>
          {raga.note && <p className="rounded-md border border-gold p-3">{raga.note}</p>}
          <ul className="flex flex-wrap gap-2">
            {pieces.map((p) => <li key={p.id}><a className="btn" href={`#/lesson/${p.id}`}>{p.title.replace(`Raga ${raga.name}: `, '')}</a></li>)}
          </ul>
          {pieces.length === 1 && <p className="text-soft">Only the aroha, avroha and pakad are typed in for this raga. Practise its sargam, alap and taans from {HAS_SCANS ? 'the pages below' : 'your copy of the book'}.</p>}
          {HAS_SCANS && <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: raga.pages[1] - raga.pages[0] + 1 }, (_, i) => raga.pages[0] + i).map((n) => (
              <button key={n} className="cursor-pointer overflow-hidden rounded-md border border-line" onClick={() => go(`/notebook/${n}`)} aria-label={`Open notebook page ${n}`}>
                <img src={pageSrc(n)} alt={`Tantu Lipi page ${n}, raga ${raga.name}`} loading="lazy" className="w-full" />
              </button>
            ))}
          </div>}
        </article>
      </div>
    </div>
  );
}

const SECTIONS: [string, number][] = [['Cover', 1], ['Violin parts', 4], ['Tuning systems', 5], ['Swara positions', 6], ['Ten thaats', 7], ['Alankars', 8], ['Murchana', 13], ['Gatkari bols', 15], ['Bowing', 17], ['Ragas', 19]];

const Thaats = () => (
  <details className="panel" open={!HAS_SCANS}>
    <summary className="cursor-pointer font-display text-xl">The ten thaats (page 7 of the book)</summary>
    <div className="overflow-x-auto"><table className="mt-2 w-full text-left">
      <thead><tr><th>Thaat</th><th>Older / Carnatic name</th><th>Swaras</th></tr></thead>
      <tbody>{data.thaats.map((t) => <tr key={t.name} className="border-t border-line"><td>{t.name}</td><td>{t.old}</td><td className="text-xl"><Line text={t.swaras} /></td></tr>)}</tbody>
    </table></div>
  </details>
);

export function Notebook({ page }: { page: number }) {
  const n = Math.min(PAGES, Math.max(1, page || 1));
  const [wide, setWide] = useState(false);
  if (!HAS_SCANS) return <div className="space-y-4"><h1 className="text-4xl">Thaats</h1><Thaats /></div>;
  return (
    <div className="space-y-4">
      <h1 className="text-4xl">Tantu Lipi, page {n}</h1>
      <div className="flex flex-wrap gap-2">
        <button className="btn" disabled={n === 1} onClick={() => go(`/notebook/${n - 1}`)}><ChevronLeft size={18} /> Previous</button>
        <button className="btn" disabled={n === PAGES} onClick={() => go(`/notebook/${n + 1}`)}>Next <ChevronRight size={18} /></button>
        <label className="flex items-center gap-2">Go to <input className="field w-20" type="number" min={1} max={PAGES} value={n} onChange={(e) => go(`/notebook/${e.target.value || 1}`)} /></label>
        <select className="field" aria-label="Jump to section" value="" onChange={(e) => go(`/notebook/${e.target.value}`)}>
          <option value="" disabled>Jump to section</option>
          {SECTIONS.map(([t, p]) => <option key={t} value={p}>{t}</option>)}
          {data.ragas.map((r) => <option key={r.id} value={r.pages[0]}>Raga {r.name}</option>)}
        </select>
        <button className="btn" onClick={() => setWide(!wide)} aria-pressed={wide}>{wide ? 'Fit width' : 'Enlarge'}</button>
      </div>
      <div className="overflow-auto rounded-lg border border-line">
        <img src={pageSrc(n)} alt={`Scanned page ${n} of Tantu Lipi`} className={wide ? 'w-[1400px] max-w-none' : 'w-full max-w-4xl'} />
      </div>
      <Thaats />
      <p className="rounded-md border border-line p-3">
        Tuning note: the fingering chart on page 6 is drawn for Pa–Sa–Pa–Sa tuning. On standard G–D–A–E with Sa = D, the open strings are mandra Ma (G), Sa (D), Pa (A) and upper Re (E), so use the app's notation for pitches rather than copying finger positions from the chart.
      </p>
    </div>
  );
}
