// Western staff reading: eight short modules with flashcard drills.
import abcjs from 'abcjs';
import { useEffect, useRef, useState } from 'react';
import { Staff } from '../components/Staff.tsx';
import { data, go } from '../lib/app.ts';
import { parseWestern } from '../lib/notation.ts';
import { update, useStore } from '../lib/store.ts';
import type { Piece, ReadingModule } from '../lib/types.ts';

interface Card { question: string; abc: string; options: string[]; answer: string }

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const shuffle = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const choices = (answer: string, pool: string[]) => shuffle([answer, ...shuffle(pool.filter((p) => p !== answer)).slice(0, 3)]);
const card = (question: string, body: string, answer: string, pool: string[], head = 'M:none\nL:1/4\nK:C'): Card =>
  ({ question, abc: `X:1\n${head}\n${body}`, answer, options: choices(answer, pool) });

const NOTES: [string, string][] = [['G,', 'G3'], ['A,', 'A3'], ['B,', 'B3'], ['C', 'C4'], ['D', 'D4'], ['E', 'E4'], ['F', 'F4'], ['G', 'G4'], ['A', 'A4'], ['B', 'B4'], ['c', 'C5'], ['d', 'D5'], ['e', 'E5'], ['f', 'F5'], ['g', 'G5'], ['a', 'A5'], ['b', 'B5']];
const DURATIONS: [string, string][] = [['4', 'Whole: 4 beats'], ['2', 'Half: 2 beats'], ['', 'Quarter: 1 beat'], ['/2', 'Eighth: 1/2 beat'], ['/4', 'Sixteenth: 1/4 beat'], ['3', 'Dotted half: 3 beats'], ['3/2', 'Dotted quarter: 1½ beats'], ['3/4', 'Dotted eighth: ¾ beat']];
const KEYS: [string, string][] = [['C', 'C major'], ['G', 'G major'], ['D', 'D major'], ['A', 'A major'], ['E', 'E major'], ['B', 'B major'], ['F', 'F major'], ['Bb', 'B♭ major'], ['Eb', 'E♭ major'], ['Ab', 'A♭ major']];
const METERS: [string, string][] = [['4/4', '4 quarter-note beats'], ['3/4', '3 quarter-note beats'], ['2/4', '2 quarter-note beats'], ['6/8', '6 eighths felt as 2'], ['9/8', '9 eighths felt as 3'], ['2/2', '2 half-note beats']];
const MARKS: [string, string][] = [['vA2', 'Down-bow'], ['uA2', 'Up-bow'], ['(AB c2)', 'Slur: one bow'], ['.A .B', 'Staccato'], ['!>!A2', 'Accent'], ['A2-A2', 'Tie: same pitch held'], ['!fermata!A2', 'Fermata: hold longer'], ['!tenuto!A2', 'Tenuto: full length']];

function makeCard(kind: ReadingModule['drill']): Card {
  switch (kind) {
    case 'strings': {
      const [abc, name] = pick([['G,', 'G3'], ['D', 'D4'], ['A', 'A4'], ['e', 'E5']]);
      return card('Which open string is this?', `${abc}4`, name, ['G3', 'D4', 'A4', 'E5']);
    }
    case 'notes': {
      const [abc, name] = pick(NOTES);
      return card('Name this note', `${abc}4`, name, NOTES.map((n) => n[1]));
    }
    case 'durations': {
      const [len, name] = pick(DURATIONS);
      return card('How long is this note in quarter-note time?', `A${len}`, name, DURATIONS.map((d) => d[1]));
    }
    case 'rests': {
      const [len, name] = pick(DURATIONS.slice(0, 5));
      return card('How long is this rest?', `z${len}`, name, DURATIONS.map((d) => d[1]));
    }
    case 'meter': {
      const [m, name] = pick(METERS);
      return card('What does this time signature mean?', 'z4', name, METERS.map((d) => d[1]), `M:${m}\nL:1/4\nK:C`);
    }
    case 'keys': {
      const [k, name] = pick(KEYS);
      return card('Which major key is this?', 'z4', name, KEYS.map((d) => d[1]), `M:none\nL:1/4\nK:${k}`);
    }
    case 'accidentals': {
      const [acc, word] = pick([['^', '♯'], ['_', '♭'], ['=', '♮']]);
      const [abc, name] = pick(NOTES.slice(3, 14));
      const answer = name.replace(/\d/, (o) => `${word}${o}`);
      const pool = NOTES.slice(3, 14).flatMap(([, n]) => ['♯', '♭', '♮'].map((w) => n.replace(/\d/, (o) => `${w}${o}`)));
      const wrong = ['♯', '♭', '♮'].filter((w) => w !== word).map((w) => name.replace(/\d/, (o) => `${w}${o}`));
      return { question: 'Name the note with its sign', abc: `X:1\nM:none\nL:1/4\nK:C\n${acc}${abc}4`, answer, options: shuffle([answer, ...wrong, pick(pool.filter((p) => p !== answer && !wrong.includes(p)))]) };
    }
    case 'bowing': {
      const [abc, name] = pick(MARKS);
      return card('What does this marking ask for?', abc, name, MARKS.map((m) => m[1]));
    }
  }
}

function Drill({ kind }: { kind: ReadingModule['drill'] }) {
  const { drills } = useStore();
  const [c, setCard] = useState(() => makeCard(kind));
  const [chosen, setChosen] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { abcjs.renderAbc(ref.current!, c.abc, { scale: 2, staffwidth: 180 }); }, [c]);
  const stat = drills[kind] ?? { right: 0, total: 0 };
  const answer = (o: string) => {
    if (chosen) return;
    setChosen(o);
    update((s) => {
      const d = s.drills[kind] ?? { right: 0, total: 0 };
      return { drills: { ...s.drills, [kind]: { right: d.right + (o === c.answer ? 1 : 0), total: d.total + 1 } } };
    });
  };
  return (
    <section className="panel space-y-3" aria-label="Flashcard drill">
      <div className="flex flex-wrap justify-between gap-2">
        <h3 className="text-2xl">Flashcards</h3>
        <span className="tabular-nums text-soft">{stat.total ? `${Math.round((stat.right / stat.total) * 100)}% right over ${stat.total} cards` : 'No cards answered yet'}</span>
      </div>
      <p className="text-lg">{c.question}</p>
      <div className="sheet flex justify-center"><div ref={ref} aria-label="Flashcard notation" role="img" /></div>
      <div className="grid gap-2 sm:grid-cols-2">
        {c.options.map((o) => (
          <button key={o} className={`btn ${chosen && o === c.answer ? '!bg-good !text-card' : chosen === o ? '!bg-sharp !text-card' : ''}`} onClick={() => answer(o)}>{o}</button>
        ))}
      </div>
      <p role="status" className="font-semibold">{chosen && (chosen === c.answer ? 'Correct.' : `Not quite. It is ${c.answer}.`)}</p>
      <button className="btn btn-primary" onClick={() => { setChosen(null); setCard(makeCard(kind)); }}>{chosen ? 'Next card' : 'Skip'}</button>
    </section>
  );
}

export function Reading({ id }: { id: number }) {
  const { drills, settings } = useStore();
  const m = data.reading.find((r) => r.id === id) ?? data.reading[0];
  const [names, setNames] = useState(true);
  const example: Piece = { id: 'ex', title: m.title, category: 'reading', mode: 'western', week: 1, bpm: 60, bars: [4], startBeat: 0, key: m.id === 2 || m.id === 6 ? 'D' : 'C', meter: '4/4', notes: parseWestern(m.example), tip: '', source: '' };
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl">Sight-reading track</h1>
        <p className="mt-1 max-w-[70ch]">From the treble clef to bow markings in eight modules. Turn note names off as soon as you stop needing them.</p>
      </header>
      <ol className="flex flex-wrap gap-2">
        {data.reading.map((r) => {
          const d = drills[r.drill];
          const mastered = d && d.total >= 20 && d.right / d.total >= 0.9;
          return <li key={r.id}><button className={`btn ${r.id === m.id ? 'btn-on' : ''}`} aria-current={r.id === m.id ? 'page' : undefined} onClick={() => go(`/reading/${r.id}`)}>{r.id}. {r.title}{mastered && ' ✓'}</button></li>;
        })}
      </ol>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-3xl">{m.title}</h2>
          <ul className="list-disc space-y-2 pl-5">{m.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <label className="flex items-center gap-2"><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} /> Show note names under the example</label>
          <Staff piece={example} saMidi={settings.saMidi} names={names ? 'western' : 'off'} />
          <p className="text-soft">A module counts as mastered at 90% over at least 20 cards.</p>
        </section>
        <Drill key={m.drill} kind={m.drill} />
      </div>
    </div>
  );
}
