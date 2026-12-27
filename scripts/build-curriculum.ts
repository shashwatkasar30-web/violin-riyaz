// Builds src/data/curriculum.json from the transcriptions in scripts/data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseSargam } from '../src/lib/notation.ts';
import { tala } from '../src/lib/talas.ts';
import type { Curriculum, Piece, Segment, Week } from '../src/lib/types.ts';
import { ALANKARS, BIHAG_ALAP, BOLS, BOWING, COMPOSITIONS, MURCHANA, RAGAS, THAATS } from './data/tantu.ts';
import { CARNATIC, READING, SLOTS, SUZUKI, WESTERN } from './data/repertoire.ts';

const SRC = (p: number | string) => `Tantu Lipi, PDF page ${p}`;
const sargam = (p: Omit<Piece, 'mode' | 'startBeat' | 'notes'> & { text: string; startBeat?: number }): Piece => {
  const { text, startBeat = 0, ...rest } = p;
  return { ...rest, mode: 'sargam', startBeat, notes: parseSargam(text) };
};

const alankarWeek = [1, 1, 2, 5, 2, 3, 4, 6, 5, 7, 7, 5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const bolWeek = [4, 4, 5, 5, 7, 7, 9, 9, 11, 12];
const bowWeek = [1, 2, 4, 6, 10, 14];

const tantuPieces: Piece[] = [
  ...ALANKARS.map((d) => sargam({
    id: `alankar-${d.n}`, title: `Alankar ${d.n}`, category: 'alankar', week: alankarWeek[d.n - 1], bpm: 60, bars: [d.bars], text: d.text,
    tip: 'Play slowly in one swara per beat, then two. Every Sa and Pa must ring against the drone.', source: SRC(d.page), tantuPage: d.page,
  })),
  sargam({ id: 'murchana', title: 'Murchana: non-stop alankar', category: 'alankar', week: 20, bpm: 72, bars: [4], text: MURCHANA.text,
    tip: 'Sixteen starting notes without stopping. Needs Sa = D or higher so mandra Ma stays on the violin.', source: SRC('13-14'), tantuPage: 13 }),
  ...BOLS.map((d) => sargam({
    id: `bol-${d.n}`, title: `Gatkari bol ${d.n}: ${d.bols}`, category: 'bowing', week: bolWeek[d.n - 1], bpm: 56, bars: [d.bars], text: d.text,
    tip: `Bol: ${d.bols}. Da = bow outward, Ra = return, Diri = both quickly inside one beat.`, source: SRC(d.page), tantuPage: d.page,
  })),
  ...BOWING.map((b) => {
    const up = ['S', 'R', 'G', 'm', 'P', 'D', 'N', "S'"];
    const notes = parseSargam([...up, ...[...up].reverse()].join(' '));
    notes.forEach((n, i) => {
      if (b.perBow > 1) {
        if (i % b.perBow === 0) n.slur = 'start';
        else if (i % b.perBow === b.perBow - 1) n.slur = 'end';
      }
    });
    return {
      id: `bowing-${b.n}`, title: `Gaj abhyas ${b.n}: ${b.perBow} swara${b.perBow > 1 ? 's' : ''} per bow`, category: 'bowing', mode: 'sargam',
      week: bowWeek[b.n - 1], bpm: 60, bars: [4], startBeat: 0, notes,
      tip: 'Divide the bow equally between the swaras. No bulge at the change.', source: SRC(b.page), tantuPage: b.page,
    } satisfies Piece;
  }),
];

const ragaWeek: Record<string, number> = {
  bhupali: 2, yaman: 4, khamaj: 6, bilawal: 8, kafi: 9, des: 10, durga: 11, bhairav: 13, bhimpalasi: 15, asavari: 16,
  jaunpuri: 17, bhairavi: 18, malkauns: 19, brindavani: 20, bahar: 20, bihag: 21, ramkali: 21, marwa: 22, puriya: 22,
  chhayanat: 23, todi: 23, lalit: 24, hamir: 12, kedar: 12, bageshri: 17, purvi: 22, kamod: 23, 'puriya-dhanashri': 22,
  jaijaiwanti: 24, basant: 24, 'tilak-kamod': 24,
};

const ragaPieces: Piece[] = RAGAS.map((r) => sargam({
  id: `${r.id}-scale`, title: `Raga ${r.name}: aroha, avroha, pakad`, category: 'raga', week: ragaWeek[r.id], bpm: 60, bars: [4],
  text: `${r.aroha} ${r.avroha} - ${r.pakad}`, ragaId: r.id, scale: `${r.thaat} thaat`,
  tip: 'Drone on. Play the aroha and avroha, breathe, then shape the pakad as one phrase.', source: SRC(r.pages[0]), tantuPage: r.pages[0],
}));

const compPieces: Piece[] = COMPOSITIONS.map((c) => {
  const raga = RAGAS.find((r) => r.id === c.ragaId)!;
  const t = tala(c.taal);
  return sargam({
    id: c.id, title: `Raga ${raga.name}: ${c.title}`, category: 'raga', week: ragaWeek[c.ragaId], bpm: c.title === 'Taans' ? 56 : 72,
    bars: t.vibhags, startBeat: c.start, taal: c.taal, text: c.text, ragaId: c.ragaId, scale: `${raga.thaat} thaat`,
    tip: c.title === 'Taans' ? 'Learn one taan at a time; each replaces the end of the sthayi line.' : `${t.name}. Say the bols, find sam, then play.`,
    source: SRC(c.page), tantuPage: c.page,
  });
});

const alap = sargam({ id: 'bihag-alap', title: 'Raga Bihag: alap, phrases 1 and 2', category: 'raga', week: 21, bpm: 60, bars: [4], text: BIHAG_ALAP.text, ragaId: 'bihag',
  scale: 'Bilawal thaat', tip: 'Unmetered feeling: the beat lengths are a guide. Glide into the marked swaras.', source: SRC(BIHAG_ALAP.page), tantuPage: BIHAG_ALAP.page });

const hindustaniTechnique: Piece[] = [
  sargam({ id: 'meend-study', title: 'Meend: glides in Yaman', category: 'tone', week: 6, bpm: 52, bars: [4],
    text: "S:2 ~G:2 R:2 ~M:2 G:2 ~P:2 M:2 ~D:2 P:2 ~S':2 N:2 ~P:2 M:2 ~R:2 S:4", tip: 'Slide with one finger on one string; arrive exactly on the swara by the middle of the beat.', source: 'Original study; meend is used throughout the Tantu Lipi alaps.' }),
  sargam({ id: 'kan-study', title: 'Kan swar: grace touches in Bhupali', category: 'tone', week: 9, bpm: 60, bars: [4],
    text: "^R S ^G R ^P G ^D P ^S' D ^D S' ^S' D ^D P ^P G ^G R ^R S - -", tip: 'Touch the note above for an instant, then settle on the written swara.', source: 'Original study.' }),
];

const pieces = [...WESTERN, ...SLOTS, ...CARNATIC, ...hindustaniTechnique, ...tantuPieces, ...ragaPieces, ...compPieces, alap];

// ---------- 24 weeks ----------

type Row = [title: string, goal: string, checkpoint: string, gate: [string, number, number, number], tone: string[], technique: string[], raga: string[], song: string[], suzuki: string];

const R: Row[] = [
  ['Tune the instrument, tune the ear', 'Ringing open strings and a D major scale that locks to the drone.', 'Posture: violin on the collarbone, left wrist straight. Bow hold: bent thumb.', ['d-major', 75, 65, 60], ['open-strings', 'alankar-1', 'alankar-2'], ['bowing-1'], ['d-major'], ['open-strings'], 'Book 1: tonalization'],
  ['First songs, first pentatonic raga', 'Twinkle, Ode to Joy and Raga Bhupali.', 'Pitch gate: 80% at 70 BPM.', ['ode-to-joy', 80, 70, 70], ['alankar-3', 'alankar-5'], ['twinkle-var-a', 'bowing-2'], ['bhupali-scale', 'bhupali-sargam-sthayi'], ['twinkle', 'ode-to-joy', 'slot-tujhe-dekha'], 'Book 1: Twinkle'],
  ['Long bows, long lines', 'Canon theme, Amazing Grace, Bhupali antara.', 'Bow stays parallel to the bridge in the mirror.', ['canon-theme', 80, 72, 70], ['alankar-6'], ['sarali-1'], ['bhupali-sargam-antara', 'bhupali-sargam-sthayi'], ['canon-theme', 'amazing-grace', 'slot-perfect', 'lightly-row'], 'Book 1: Lightly Row, Song of the Wind'],
  ['Kalyan opens: tivra Ma', 'Raga Yaman and the high second and third fingers.', 'Phase 1 review: intonation of M against drone.', ['yaman-scale', 80, 75, 70], ['alankar-7', 'bol-1', 'bol-2'], ['bowing-3', 'sarali-2'], ['yaman-scale', 'yaman-sargam-sthayi'], ['aunt-rhody', 'frere-jacques'], 'Book 1: Aunt Rhody, O Come Little Children'],
  ['Teentaal and the antara', 'Hold the 16-beat cycle through Yaman sthayi and antara.', 'Clap X 2 0 3 while singing the sargam.', ['yaman-sargam-sthayi', 80, 75, 72], ['alankar-9', 'alankar-12', 'bol-3', 'bol-4'], ['sarali-3', 'sarali-4'], ['yaman-sargam-antara', 'yaman-saral-gat'], ['auld-lang-syne', 'slot-kal-ho'], 'Book 1: May Song, Long Long Ago'],
  ['Slurs and glides', 'Legato, first meend, Raga Khamaj with both Ni.', 'Right wrist and fingers absorb the bow change.', ['legato-study', 82, 75, 66], ['alankar-8', 'meend-study'], ['legato-study', 'bowing-4', 'sarali-5', 'sarali-6'], ['khamaj-scale', 'khamaj-sargam-sthayi', 'yaman-second-sargam'], ['auld-lang-syne'], 'Book 1: Allegro, Perpetual Motion'],
  ['Even detaché', 'Steady eighths, janta varisai, Khamaj antara.', 'Record the same take twice: scores within 5 points.', ['khamaj-sargam-sthayi', 82, 75, 72], ['alankar-10', 'alankar-11', 'bol-5', 'bol-6'], ['detache-study', 'janta-1'], ['khamaj-sargam-antara', 'yaman-taans'], ['slot-hallelujah'], 'Book 1: Allegretto, Andantino'],
  ['Bilawal and a moving Canon', 'Vakra (zig-zag) phrases of Alhaiya Bilawal.', 'Phase 2 review: Yaman concert order, scale then gat then taan.', ['canon-quarters', 82, 78, 72], ['alankar-13'], ['janta-2'], ['bilawal-scale', 'bilawal-sargam-sthayi', 'bhupali-taans'], ['canon-quarters'], 'Book 1: Etude, Minuet 1'],
  ['Komal Ga arrives', 'Raga Kafi, martelé, kan swar.', 'Low second finger: komal g sits close to Re.', ['kafi-sargam-sthayi', 82, 78, 72], ['alankar-14', 'kan-study', 'bol-7', 'bol-8'], ['martele-study', 'dhattu-1'], ['kafi-scale', 'kafi-sargam-sthayi', 'kafi-sargam-antara', 'bilawal-sargam-antara'], ['slot-lag-ja-gale'], 'Book 1: Minuet 2, 3'],
  ['Des and the minuet', 'Fast pairs of Des; Baroque minuet bowing.', 'Bow distribution plan written before playing.', ['minuet-g', 83, 80, 84], ['alankar-15', 'bowing-5'], ['sphurita'], ['des-scale', 'des-sargam-sthayi', 'des-sargam-antara'], ['minuet-g'], 'Book 1: Happy Farmer, Gavotte'],
  ['Durga and staccato', 'Pentatonic Durga, Rupaka alankaram, singing slow song.', 'Shoulders free after 10 minutes of staccato.', ['durga-sargam-sthayi', 83, 80, 76], ['alankar-16', 'bol-9'], ['staccato-study', 'alankaram-rupaka'], ['durga-scale', 'durga-sargam-sthayi', 'durga-sargam-antara'], ['slot-tum-hi-ho'], 'Book 2: Judas Maccabaeus, Musette'],
  ['Midpoint recital', 'Perform Yaman, a Western piece and a song without stopping.', 'Record a 10-minute recital and listen back the next day.', ['yaman-saral-gat', 85, 80, 80], ['alankar-17', 'bol-10'], ['jaaru'], ['yaman-saral-gat', 'des-sargam-sthayi'], ['greensleeves', 'canon-quarters'], "Book 2: Hunters' Chorus, Long Long Ago"],
  ['Third position and Bhairav', 'First shift; komal Re and Dha of Bhairav.', 'Thumb travels with the hand on every shift.', ['bhairav-sargam-sthayi', 83, 82, 72], ['alankar-18'], ['shift-1', 'sri-gananatha'], ['bhairav-scale', 'bhairav-sargam-sthayi'], ['minuet-g'], 'Book 2: Waltz, Bourrée'],
  ['Oscillation', 'Kampita and the andolan of Bhairav.', 'Oscillate in time: two swings a beat, then three.', ['bhairav-sargam-antara', 84, 82, 76], ['alankar-19', 'bowing-6'], ['kampita', 'shift-1'], ['bhairav-sargam-antara', 'bhairav-taans'], ['slot-my-heart'], 'Book 2: Two Grenadiers'],
  ['Vibrato and spiccato', 'Even vibrato; controlled bounce; Bhimpalasi.', 'Vibrato lands on pitch at the top of every swing.', ['bhimpalasi-sargam-sthayi', 84, 85, 76], ['alankar-20', 'vibrato-study'], ['spiccato-study'], ['bhimpalasi-scale', 'bhimpalasi-sargam-sthayi', 'bhimpalasi-sargam-antara'], ['slot-my-heart', 'canon-theme'], 'Book 3: Gavotte (Martini)'],
  ['Two strings at once', 'Double stops, Asavari, nokku.', 'Phase 4 review: shift, vibrato and double stop in one take.', ['asavari-sargam-sthayi', 84, 85, 76], ['alankar-21'], ['double-stops', 'nokku'], ['asavari-scale', 'asavari-sargam-sthayi', 'asavari-sargam-antara'], ['greensleeves'], 'Book 3: Minuet, Gavotte in G minor'],
  ['Jaunpuri', 'Asavari-family contrast: shuddha Re, descending komal Ga.', 'Name the raga from a played pakad.', ['jaunpuri-sargam-sthayi', 85, 85, 80], ['alankar-22'], ['kampita', 'vibrato-study'], ['jaunpuri-scale', 'jaunpuri-sargam-sthayi', 'jaunpuri-sargam-antara', 'bageshri-scale'], ['slot-lag-ja-gale'], 'Book 3: Humoresque'],
  ['Bhairavi', 'All four komal swaras with soft meend.', 'Every komal note checked against the tuner, then by ear alone.', ['bhairavi-sargam-sthayi', 85, 85, 80], ['alankar-23', 'meend-study'], ['jaaru'], ['bhairavi-scale', 'bhairavi-sargam-sthayi', 'bhairavi-sargam-antara'], ['slot-tum-hi-ho'], 'Book 3: Gavotte (Becker)'],
  ['Malkauns', 'Pentatonic depth: slow gamak and strong madhyam.', 'Two minutes of free alap without leaving the raga.', ['malkauns-gat-sthayi', 85, 85, 84], ['alankar-24'], ['sphurita', 'nokku'], ['malkauns-scale', 'malkauns-gat-sthayi', 'malkauns-gat-antara'], ['slot-kal-ho'], 'Book 4: Seitz No. 2'],
  ['Seven-beat cycles', 'Tivra (Brindavani Sarang) and Rupak (Bahar).', 'Count 3+2+2 aloud without the click.', ['brindavani-sargam-sthayi', 85, 85, 84], ['murchana'], ['detache-study', 'martele-study'], ['brindavani-sargam-sthayi', 'brindavani-sargam-antara', 'bahar-gat-sthayi', 'bahar-gat-antara'], ['slot-perfect'], 'Book 4: Seitz No. 5, 1st movement'],
  ['Alap: Bihag', 'Unhurried alap, meend, and a Bhairav-family gat in Ramkali.', 'One alap recorded with no restart.', ['bihag-scale', 86, 86, 72], ['bihag-alap'], ['meend-study', 'kan-study'], ['bihag-alap', 'ramkali-gat-sthayi', 'ramkali-gat-antara'], ['slot-hallelujah'], 'Book 4: Seitz No. 5, 3rd movement'],
  ['Twilight ragas', 'Marwa and Puriya: komal Re against tivra Ma.', 'Hold r against the drone for eight beats within 10 cents.', ['marwa-gat-sthayi', 86, 87, 84], ['alankar-23'], ['spiccato-study', 'double-stops'], ['marwa-gat-sthayi', 'marwa-gat-antara', 'puriya-sargam-sthayi', 'puriya-sargam-antara'], ['canon-double'], 'Book 4: Vivaldi A minor, 1st movement'],
  ['Concert preparation', 'Chhayanat and the Todi shehnai gat; build your programme.', 'Full run-through in performance clothes, no stopping.', ['todi-shehnai-gat-sthayi', 87, 88, 84], ['murchana'], ['kampita', 'shift-1'], ['chhayanat-sargam-sthayi', 'chhayanat-sargam-antara', 'todi-shehnai-gat-sthayi', 'todi-shehnai-gat-antara'], ['canon-double', 'slot-my-heart'], 'Book 4: Vivaldi A minor, 3rd movement'],
  ['Recital week', 'One piece from each tradition, performed as a 20-minute set.', 'Final gate: every set piece at 85% or higher.', ['yaman-taans', 85, 88, 76], ['alankar-1', 'vibrato-study'], ['sri-gananatha'], ['yaman-sargam-sthayi', 'yaman-taans', 'bhairavi-sargam-sthayi', 'lalit-gat-sthayi'], ['canon-double', 'slot-lag-ja-gale'], 'Book 4: Bach Double, 1st movement'],
];

const weeks: Week[] = R.map(([title, goal, checkpoint, [pieceId, pitch, score, bpm], tone, technique, raga, song, suzuki], i) => {
  const week = i + 1;
  const late = week > 12;
  const segments: Segment[] = [
    { block: 'Tone & Scales', minutes: 15, focus: 'Long bows on the drone, then the alankar of the week.', pieceIds: tone },
    { block: 'Sight Reading', minutes: 10, focus: `Reading module ${Math.min(8, Math.ceil(week / 1.5))}: lesson, flashcards, then play one staff piece with note names off.`, pieceIds: [] },
    { block: 'Technique', minutes: late ? 20 : 15, focus: checkpoint, pieceIds: technique },
    { block: 'Raga & Etude', minutes: late ? 25 : 20, focus: goal, pieceIds: raga },
    { block: 'Song', minutes: 15, focus: 'Apply today’s scale and bow stroke to real music.', pieceIds: song },
  ];
  return {
    week, phase: Math.ceil(week / 4), title, goal, checkpoint, segments, suzuki,
    gate: { pieceId, pitch, score, bpm }, readingModule: Math.min(8, Math.ceil(week / 1.5)),
  };
});

const curriculum: Curriculum = {
  phases: [
    { phase: 1, name: 'Foundation and first songs', weeks: '1–4', outcome: 'Reliable D major, Bhupali and Yaman scale, first four songs.' },
    { phase: 2, name: 'Taal and legato', weeks: '5–8', outcome: 'Teentaal compositions in Yaman and Khamaj; slurs and detaché.' },
    { phase: 3, name: 'Colour and articulation', weeks: '9–12', outcome: 'Kafi, Des, Durga; martelé and staccato; midpoint recital.' },
    { phase: 4, name: 'Shifting, vibrato, gamak', weeks: '13–16', outcome: 'Third position, vibrato, kampita, Bhairav and Bhimpalasi.' },
    { phase: 5, name: 'Depth and long cycles', weeks: '17–20', outcome: 'Komal ragas, seven-beat talas, non-stop alankar.' },
    { phase: 6, name: 'Performance', weeks: '21–24', outcome: 'A 20-minute programme across the four traditions.' },
  ],
  weeks, pieces, ragas: RAGAS, thaats: THAATS, reading: READING,
};

// ---------- integrity checks ----------
const ids = new Set<string>();
for (const p of pieces) {
  if (ids.has(p.id)) throw new Error(`Duplicate piece id ${p.id}`);
  ids.add(p.id);
  if (!p.week || !p.notes.length) throw new Error(`Incomplete piece ${p.id}`);
}
for (const w of weeks) {
  for (const id of [w.gate.pieceId, ...w.segments.flatMap((s) => s.pieceIds)]) {
    if (!ids.has(id)) throw new Error(`Week ${w.week} references unknown piece ${id}`);
  }
}

mkdirSync(new URL('../src/data', import.meta.url), { recursive: true });
writeFileSync(new URL('../src/data/curriculum.json', import.meta.url), JSON.stringify({ ...curriculum, suzuki: SUZUKI }));
console.log(`curriculum.json: ${weeks.length} weeks, ${pieces.length} pieces, ${RAGAS.length} ragas`);
