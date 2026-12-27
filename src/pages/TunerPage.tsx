import { Check, Mic, MicOff, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Contour, TunerReadout, usePitch, type Live } from '../components/Tuner.tsx';
import { HAS_SCANS } from '../lib/app.ts';
import { openMic, playTargets } from '../lib/audio.ts';
import { PITCH_NAMES, midiName } from '../lib/notation.ts';
import { midiToFreq } from '../lib/score.ts';
import { setSettings, useStore } from '../lib/store.ts';
import { STRINGS, swaraName, tuningStep } from '../lib/tuning.ts';

const TONE = { ok: 'text-good', low: 'text-flat', high: 'text-sharp', none: 'text-soft' };

export function TunerPage() {
  const { settings } = useStore();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState('');
  const [sel, setSel] = useState(0); // A string first
  const [done, setDone] = useState<string[]>([]);
  const history = useRef<Live[]>([]);
  const held = useRef(0);
  const ref = useRef<MediaStream | null>(null);
  ref.current = stream;
  const s = STRINGS[sel];
  const shift = 12 * Math.log2(settings.a4 / 440);

  const live = usePitch(stream, (f) => {
    history.current.push(f);
    if (history.current.length > 300) history.current.shift();
    const ok = f.midi !== null && Math.abs((f.midi - shift - s.midi) * 100) <= 4;
    held.current = ok ? held.current + 1 : 0;
    // about one second steady in tune ticks the string off
    if (held.current === 25) setDone((d) => (d.includes(s.name) ? d : [...d, s.name]));
  });
  useEffect(() => () => ref.current?.getTracks().forEach((t) => t.stop()), []);
  useEffect(() => { held.current = 0; }, [sel]);

  const toggle = async () => {
    if (stream) { stream.getTracks().forEach((t) => t.stop()); setStream(null); return; }
    try { setError(''); setStream(await openMic()); } catch (e) { setError((e as Error).message); }
  };
  const step = tuningStep(live.midi === null ? null : (live.midi - shift - s.midi) * 100);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl">Tune your violin</h1>
        <p className="mt-1 max-w-[70ch]">Tune four strings before every practice, in the order A, D, G, E. Choose a string, turn the mic on, bow it softly and long, and follow the instruction.</p>
      </header>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="String to tune">
        {STRINGS.map((x, i) => (
          <button key={x.name} aria-pressed={i === sel} onClick={() => setSel(i)} className={`btn !h-auto flex-col !items-start !justify-start gap-0 py-3 text-left ${i === sel ? '!border-2 !border-accent' : ''}`}>
            <span className="flex w-full justify-between"><span className="font-display text-2xl">{i + 1}. {x.name} string</span>{done.includes(x.name) && <Check className="text-good" aria-label="tuned" />}</span>
            <span className="text-soft tabular-nums">{midiName(x.midi)} · {midiToFreq(x.midi, settings.a4).toFixed(1)} Hz · {swaraName(Math.round(x.midi) - settings.saMidi)}</span>
            <span className="text-sm text-soft">{x.where}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={toggle}>{stream ? <><MicOff size={18} /> Turn mic off</> : <><Mic size={18} /> Start tuning</>}</button>
        <button className="btn" onClick={() => playTargets([{ index: 0, start: 0, dur: 3, midi: s.midi + shift, ornamented: false }])}><Volume2 size={18} /> Hear the {s.name} string</button>
        {sel < 3 && <button className="btn" onClick={() => setSel(sel + 1)}>Next string</button>}
        <label className="flex items-center gap-2">A4 <input className="field w-24" type="number" min={415} max={466} value={settings.a4} onChange={(e) => { const v = Number(e.target.value); if (v >= 400 && v <= 480) setSettings({ a4: v }); }} /> Hz</label>
      </div>
      {error && <p role="alert" className="rounded-md border border-sharp p-3 text-sharp">{error}</p>}

      <div className="panel space-y-4">
        <p role="status" className={`font-display text-3xl ${stream ? TONE[step.state] : 'text-soft'}`}>
          {stream ? step.text : 'Turn the mic on to begin.'}
        </p>
        <TunerReadout midi={live.midi} saMidi={settings.saMidi} a4={settings.a4} target={s.midi} />
        <Contour history={history} saMidi={settings.saMidi} />
        {done.length === 4 && <p className="font-semibold text-good">All four strings were in tune. Bow A with D, D with G and A with E together: each pair should ring without wobbling.</p>}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel">
          <h2 className="text-2xl">How to tune</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li><b>Set the A first</b> (440 Hz unless you play with an instrument tuned differently). The other strings follow from it.</li>
            <li><b>Small error, under about a quarter tone: use the fine tuner</b> at the tailpiece, if that string has one. Screwing in (clockwise) raises the pitch; unscrewing lowers it.</li>
            <li><b>Large error: use the peg.</b> Rest the violin on your knee with the strings facing you. Pluck while turning in small movements, pushing the peg gently into the pegbox so it holds. Winding the string tighter raises the pitch.</li>
            <li><b>Arrive from below.</b> If you are sharp, go slightly under the note, then come up to it so the string stays put.</li>
            <li>After A, tune D, then G, then E. Check A again, because changing tension moves the others a little.</li>
            <li>Finish by ear: bow neighbouring strings together and remove the slow beating.</li>
          </ol>
        </section>
        <section className="panel">
          <h2 className="text-2xl">Safety checks</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>Never keep winding a string above its note; the thin E breaks most easily. Check the note name on this screen before turning more.</li>
            <li>The bridge should stand upright. If it leans toward the fingerboard after tuning, have a teacher or luthier straighten it.</li>
            <li>If a fine tuner is screwed fully in, unscrew it, then retune with the peg.</li>
            <li>A very slack string may not register here. Raise it by ear against “Hear the string” first.</li>
          </ul>
          <h3 className="mt-4 text-xl">Then your Sa and the drone</h3>
          <p>With Sa = {PITCH_NAMES[settings.saMidi % 12]}, the open strings are {[2, 1, 0, 3].map((i) => `${STRINGS[i].name} = ${swaraName(Math.round(STRINGS[i].midi) - settings.saMidi)}`).join(', ')}. Start the Tanpura in the bar below and match an open string to it before the first scale.</p>
          <p className="mt-2 text-soft">Tantu Lipi ({HAS_SCANS ? <a className="underline" href="#/notebook/5">page 5</a> : 'page 5'}) also lists Indian tunings, with Pa Sa Pa Sa as the most common in Hindustani playing. This course keeps G–D–A–E and moves Sa instead.</p>
        </section>
      </div>
    </div>
  );
}
