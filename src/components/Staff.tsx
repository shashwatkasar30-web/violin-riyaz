import abcjs from 'abcjs';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toAbc, type AbcOptions } from '../lib/abc.ts';
import type { Piece } from '../lib/types.ts';

interface Props extends Omit<AbcOptions, 'barsPerLine'> {
  piece: Piece;
  /** CSS class per note index, used to colour results and the playing note */
  marks?: Record<number, string>;
  scale?: number;
}

export function Staff({ piece, saMidi, names, marks, scale = 1.25 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  // fewer bars per line on narrow screens and at large sizes
  const fit = Math.max(1, Math.min(4, Math.floor(width / scale / 165)));
  const barsPerLine = piece.taal ? Math.min(piece.bars.length, fit) : fit;
  const { abc, noteOf } = useMemo(() => toAbc(piece, { saMidi, names, barsPerLine }), [piece, saMidi, names, barsPerLine]);

  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    abcjs.renderAbc(ref.current!, abc, {
      add_classes: true,
      // draw narrower than the box, then let the SVG stretch: that enlarges the notes by `scale`
      responsive: 'resize',
      staffwidth: Math.max(240, width / scale),
      paddingleft: 0,
      paddingright: 0,
    });
  }, [abc, width, scale]);

  useEffect(() => {
    const heads = ref.current!.querySelectorAll('.abcjs-note, .abcjs-rest');
    heads.forEach((h, i) => {
      h.classList.remove('n-good', 'n-sharp', 'n-flat', 'n-miss', 'n-now');
      const m = marks?.[noteOf[i]];
      if (m) h.classList.add(m);
    });
  }, [marks, noteOf, abc, width, scale]);

  return (
    <div className="sheet overflow-x-auto">
      <div ref={ref} role="img" aria-label={`Staff notation for ${piece.title}`} />
    </div>
  );
}
