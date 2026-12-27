// Bhatkhande-style sargam: komal underlined, tivra stroke, octave dots, beat groups, tala marks, meend arcs.
import { noteMidi, swaraInfo } from '../lib/notation.ts';
import { tala } from '../lib/talas.ts';
import type { Note, Piece } from '../lib/types.ts';

export function Swara({ semi, script = 'deva' }: { semi: number; script?: 'deva' | 'latin' }) {
  const s = swaraInfo(semi);
  return (
    <span className="relative inline-flex flex-col items-center leading-none" aria-label={`${s.komal ? 'komal ' : s.tivra ? 'tivra ' : ''}${s.latin}`}>
      <span className="h-[0.35em] text-[0.7em] leading-[0.35em]">{s.octave > 0 ? '•' : ''}</span>
      <span className={`py-1 ${s.komal ? 'komal' : ''} ${s.tivra ? 'tivra' : ''}`}>{script === 'deva' ? s.deva : s.latin}</span>
      <span className="mt-0.5 h-[0.35em] text-[0.7em] leading-[0.35em]">{s.octave < 0 ? '•' : ''}</span>
    </span>
  );
}

interface Unit { note: Note; index: number; held: boolean }

const ORN_SIGN: Record<string, string> = { kan: 'kan', kampita: '〰', nokku: '↓', jaaru: '↗', sphurita: '∴', vibrato: '〜' };

/** Split the notes into whole beats; a note that carries on shows as a dash. */
function beats(piece: Piece): Unit[][] {
  const out: Unit[][] = [];
  let t = piece.startBeat;
  piece.notes.forEach((note, index) => {
    let at = t;
    const end = t + note.d;
    let held = false;
    while (at < end - 1e-6) {
      const b = Math.floor(at + 1e-6);
      (out[b] ??= []).push({ note, index, held });
      at = Math.min(end, b + 1);
      held = true;
    }
    t = end;
  });
  return out;
}

export function Sargam({ piece, saMidi, marks, script = 'deva', size = 'text-2xl' }: {
  piece: Piece; saMidi: number; marks?: Record<number, string>; script?: 'deva' | 'latin'; size?: string;
}) {
  const t = piece.taal ? tala(piece.taal) : null;
  const cycle = t ? t.beats : piece.bars.reduce((a, b) => a + b, 0) * (piece.bars.length > 1 ? 1 : 4);
  const sizes = t ? t.vibhags : Array.from({ length: cycle / piece.bars[0] }, () => piece.bars[0]);
  const all = beats(piece);
  const rows = Math.ceil(all.length / cycle);
  const colour: Record<string, string> = { 'n-good': 'text-[oklch(0.5_0.14_148)]', 'n-sharp': 'text-[oklch(0.55_0.2_32)]', 'n-flat': 'text-[oklch(0.48_0.17_255)]', 'n-miss': 'opacity-30', 'n-now': 'text-[oklch(0.55_0.2_35)]' };

  return (
    <div className={`sheet overflow-x-auto ${size}`} lang={script === 'deva' ? 'hi' : undefined}>
      {Array.from({ length: rows }, (_, row) => {
        let at = row * cycle;
        return (
          <div key={row} className="flex min-w-max border-b border-black/10 py-1 last:border-0">
            {sizes.map((n, v) => {
              const start = at;
              at += n;
              return (
                <div key={v} className="flex flex-col border-l border-black/40 px-2 last:border-r">
                  <div className="flex">
                    {Array.from({ length: n }, (_, k) => {
                      const units = all[start + k] ?? [];
                      return (
                        <div key={k} className="flex min-w-12 flex-col items-center px-1">
                          <div className={`flex min-h-[2.4em] items-center gap-0.5 ${units.length > 1 ? 'rounded-b-full border-b-2 border-black/50' : ''}`}>
                            {units.map((u, i) => {
                              if (u.held) return <span key={i} className="px-1 opacity-60">–</span>;
                              if (u.note.n === null) return <span key={i} className="px-1 opacity-40">𝄽</span>;
                              const semi = noteMidi(piece, u.note.n, saMidi) - saMidi;
                              const orn = u.note.orn;
                              return (
                                <span key={i} className={`relative ${colour[marks?.[u.index] ?? ''] ?? ''}`} title={orn}>
                                  {orn === 'meend' && (
                                    <svg className="absolute -top-2 -left-4 h-3 w-8" viewBox="0 0 32 12" aria-hidden="true"><path d="M1 11 Q16 -6 31 11" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                                  )}
                                  {orn && orn !== 'meend' && <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[0.5em]">{ORN_SIGN[orn]}</span>}
                                  <Swara semi={semi} script={script} />
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {t && t.group !== 'Western' && <span className="text-sm font-semibold opacity-60">{t.marks[v]}</span>}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
