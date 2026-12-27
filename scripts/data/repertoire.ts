// Carnatic, Western and song material. Only public-domain / traditional melodies and original studies are
// encoded here. Copyrighted songs get an original preparation study plus a slot for the player's own notation.
import { parseSargam, parseWestern } from '../../src/lib/notation.ts';
import type { Category, Piece, ReadingModule } from '../../src/lib/types.ts';

interface W { id: string; title: string; week: number; bpm: number; text: string; tip: string; source: string; key?: string; meter?: string; pickup?: number; category?: Category }

const western = ({ id, title, week, bpm, text, tip, source, key = 'D', meter = '4/4', pickup, category = 'western' }: W): Piece => {
  const [num, den] = meter.split('/').map(Number);
  const bar = (num * 4) / den;
  return {
    id, title, week, bpm, tip, source, key, meter, category, mode: 'western',
    bars: [bar], startBeat: pickup ? bar - pickup : 0, notes: parseWestern(text),
  };
};

const PD = 'Public domain / traditional melody, typed in for this app. Compare with your printed edition.';
const OWN = 'Original study written for this course.';
const rep = (s: string, n: number) => Array(n).fill(s).join(' ');

export const WESTERN: Piece[] = [
  western({ id: 'open-strings', title: 'Open-string landmarks G D A E', week: 1, bpm: 60, category: 'tone', source: OWN,
    tip: 'Bow hold check: bent thumb, curved little finger on the stick. Draw each bow parallel to the bridge, halfway between bridge and fingerboard.',
    text: 'G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4' }),
  western({ id: 'd-major', title: 'D major scale, tuned to open strings', week: 1, bpm: 60, source: OWN,
    tip: 'Check third-finger G against open G and first-finger E against open A. They must ring.',
    text: 'D4:2 E4:2 F#4:2 G4:2 A4:2 B4:2 C#5:2 D5:2 D5:2 C#5:2 B4:2 A4:2 G4:2 F#4:2 E4:2 D4:2' }),
  western({ id: 'twinkle', title: 'Twinkle, Twinkle (Suzuki Book 1 theme, in A)', week: 2, bpm: 70, key: 'A', source: PD,
    tip: 'Stop the bow between the repeated notes. Fingers stay down on the string when you move up.',
    text: 'A4 A4 E5 E5 F#5 F#5 E5:2 D5 D5 C#5 C#5 B4 B4 A4:2 E5 E5 D5 D5 C#5 C#5 B4:2 E5 E5 D5 D5 C#5 C#5 B4:2 A4 A4 E5 E5 F#5 F#5 E5:2 D5 D5 C#5 C#5 B4 B4 A4:2' }),
  western({ id: 'twinkle-var-a', title: 'Twinkle Variation A rhythm (detaché and stopped bow)', week: 2, bpm: 60, key: 'A', source: PD,
    tip: 'Four short middle-of-bow strokes, then two stopped strokes. Elbow does the work.',
    text: ['A4', 'A4', 'E5', 'E5', 'F#5', 'F#5'].map((n) => `${rep(`${n}:0.25`, 4)} ${n}:0.5. ${n}:0.5.`).join(' ') + ' ' + `${rep('E5:0.25', 4)} E5:0.5. E5:0.5. ${rep('E5:0.25', 4)} E5:0.5. E5:0.5.` }),
  western({ id: 'ode-to-joy', title: 'Ode to Joy (Beethoven)', week: 2, bpm: 70, source: PD, category: 'song',
    tip: 'English-repertoire milestone for week 2: even bows, one per note.',
    text: 'F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4:1.5 E4:0.5 E4:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:0.5 D4:2' }),
  western({ id: 'lightly-row', title: 'Lightly Row (Suzuki Book 1)', week: 3, bpm: 76, key: 'A', source: PD,
    tip: 'Prepare the third finger early; keep first finger resting on the string.',
    text: 'E5 C#5 C#5:2 D5 B4 B4:2 A4 B4 C#5 D5 E5 E5 E5:2 E5 C#5 C#5:2 D5 B4 B4:2 A4 C#5 E5 E5 A4:4' }),
  western({ id: 'canon-theme', title: 'Canon in D, violin theme (Pachelbel)', week: 3, bpm: 70, source: PD, category: 'song',
    tip: 'Whole bows, no gap at the bow change. Listen for ringing D and A notes.',
    text: 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:2 C#5:2 B4:2 A4:2 G4:2 F#4:2 G4:2 E4:2' }),
  western({ id: 'amazing-grace', title: 'Amazing Grace, first half (pentatonic, pairs with Bhupali)', week: 3, bpm: 72, meter: '3/4', pickup: 1, source: PD, category: 'song',
    tip: 'Same five notes as Bhupali with Sa = D. Slur the two eighths in one bow.',
    text: 'A3 D4:2 (F#4:0.5 D4:0.5) F#4:2 E4 D4:2 B3 A3:2 A3 D4:2 (F#4:0.5 D4:0.5) F#4:2 E4 A4:3' }),
  western({ id: 'aunt-rhody', title: 'Go Tell Aunt Rhody (Suzuki Book 1)', week: 4, bpm: 80, key: 'A', source: PD,
    tip: 'Ring tone: let the string keep vibrating after each stopped note.',
    text: 'C#5:2 C#5 B4 A4:2 A4:2 B4:2 B4 D5 C#5 B4 A4:2 E5:2 E5 D5 C#5:2 C#5:2 B4 A4 B4 C#5 A4:4' }),
  western({ id: 'frere-jacques', title: 'Frère Jacques, string crossing round', week: 4, bpm: 88, source: PD,
    tip: 'Move the bow arm level first, then play. No scrape on the crossing.',
    text: 'D4 E4 F#4 D4 D4 E4 F#4 D4 F#4 G4 A4:2 F#4 G4 A4:2 (A4:0.5 B4:0.5) (A4:0.5 G4:0.5) F#4 D4 (A4:0.5 B4:0.5) (A4:0.5 G4:0.5) F#4 D4 D4 A3 D4:2 D4 A3 D4:2' }),
  western({ id: 'auld-lang-syne', title: 'Auld Lang Syne', week: 5, bpm: 76, pickup: 1, source: PD, category: 'song',
    tip: 'Dotted rhythm: save bow on the short note.',
    text: 'A3 D4:1.5 D4:0.5 D4 F#4 E4:1.5 D4:0.5 E4 F#4 D4:1.5 D4:0.5 F#4 A4 B4:3 B4 A4:1.5 F#4:0.5 F#4 D4 E4:1.5 D4:0.5 E4 F#4 D4:1.5 B3:0.5 B3 A3 D4:3' }),
  western({ id: 'legato-study', title: 'Legato slurs: two, four and eight to a bow', week: 6, bpm: 66, source: OWN, category: 'bowing',
    tip: 'Bow speed stays constant; only the left hand moves quickly.',
    text: '(D4:0.5 E4:0.5) (F#4:0.5 G4:0.5) (A4:0.5 B4:0.5) (C#5:0.5 D5:0.5) (D5:0.5 C#5:0.5 B4:0.5 A4:0.5) (G4:0.5 F#4:0.5 E4:0.5 D4:0.5) (D4:0.5 E4:0.5 F#4:0.5 G4:0.5 A4:0.5 B4:0.5 C#5:0.5 D5:0.5) D5:4' }),
  western({ id: 'detache-study', title: 'Detaché eighths (Wohlfahrt-style)', week: 7, bpm: 72, key: 'C', source: OWN, category: 'bowing',
    tip: 'Upper half of the bow, no accents. Then work Wohlfahrt Op. 45 No. 1 from your book.',
    text: [0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2, 3, 4, 3, 2, 1].map((k) => `${['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'][i + k]}:0.5`).join(' ')).join(' ') + ' C4:4' }),
  western({ id: 'canon-quarters', title: 'Canon in D, moving variation', week: 8, bpm: 72, source: PD, category: 'song',
    tip: 'Quarter-note variation over the same ground. Plan the string crossings.',
    text: 'D4 F#4 A4 G4 F#4 D4 F#4 E4 D4 B3 D4 A4 G4 B4 A4 G4 F#4 D4 E4 C#5 D5 F#5 A5 A4 B4 G4 A4 F#4 D4 D5 D5:1.5 C#5:0.5' }),
  western({ id: 'martele-study', title: 'Martelé: pinch, release, stop', week: 9, bpm: 66, source: OWN, category: 'bowing',
    tip: 'Weight on the string before moving; release as the stroke starts. Silence between notes.',
    text: rep('D4:0.5> R:0.5 F#4:0.5> R:0.5 A4:0.5> R:0.5 D5:0.5> R:0.5 C#5:0.5> R:0.5 A4:0.5> R:0.5 G4:0.5> R:0.5 E4:0.5> R:0.5', 2) }),
  western({ id: 'minuet-g', title: 'Minuet in G (Petzold; Suzuki Book 1 Minuet 3), first 8 bars', week: 10, bpm: 88, key: 'G', meter: '3/4', source: PD,
    tip: 'First beat leads, beats two and three are lighter.',
    text: 'D5 (G4:0.5 A4:0.5 B4:0.5 C5:0.5) D5 G4. G4. E5 (C5:0.5 D5:0.5 E5:0.5 F#5:0.5) G5 G4. G4. C5 (D5:0.5 C5:0.5 B4:0.5 A4:0.5) B4 (C5:0.5 B4:0.5 A4:0.5 G4:0.5) F#4 (G4:0.5 A4:0.5 B4:0.5 G4:0.5) A4:3' }),
  western({ id: 'staccato-study', title: 'Staccato in one bow direction', week: 11, bpm: 60, source: OWN, category: 'bowing',
    tip: 'Several stopped notes on the same up-bow; the index finger gives each bite.',
    text: rep('D4:0.5. E4:0.5. F#4:0.5. G4:0.5. A4:2 A4:0.5. G4:0.5. F#4:0.5. E4:0.5. D4:2', 2) }),
  western({ id: 'greensleeves', title: 'Greensleeves, first phrase', week: 12, bpm: 90, key: 'Am', meter: '3/4', pickup: 1, source: PD, category: 'song',
    tip: 'Minor colour with a raised G sharp. Sing the long-short lilt.',
    text: 'A4 C5:2 D5 E5:1.5 F5:0.5 E5 D5:2 B4 G4:1.5 A4:0.5 B4 C5:2 A4 A4:1.5 G#4:0.5 A4 B4:2 G#4 E4:3' }),
  western({ id: 'shift-1', title: 'First to third position on the A string', week: 13, bpm: 60, key: 'D', source: OWN,
    tip: 'Release thumb pressure, glide on the guide finger, arrive with the hand shape intact. Third position: first finger on D.',
    text: 'B4:2 D5:2 B4:2 D5:2 (B4 C#5 D5 E5) (F#5:2 E5:2) (D5 C#5 B4:2) D5:2 E5:2 F#5:2 G5:2 F#5:2 E5:2 D5:4' }),
  western({ id: 'spiccato-study', title: 'Spiccato from the balance point', week: 15, bpm: 76, source: OWN, category: 'bowing',
    tip: 'Drop the bow near the balance point and let it rebound. Start slow with a large, relaxed bounce.',
    text: ['D4', 'E4', 'F#4', 'G4', 'A4', 'G4', 'F#4', 'E4'].map((n) => rep(`${n}:0.5.`, 4)).join(' ') + ' D4:4' }),
  western({ id: 'vibrato-study', title: 'Vibrato: slow pulses to even oscillation', week: 15, bpm: 60, source: OWN, category: 'tone',
    tip: 'Roll the fingertip back toward the scroll and return to pitch. 2, then 3, then 4 pulses per beat.',
    text: 'B4:4~ B4:4~ C#5:4~ C#5:4~ D5:4~ A4:4~ F#4:4~ D4:4~' }),
  western({ id: 'double-stops', title: 'Double stops with an open-string drone', week: 16, bpm: 56, source: OWN,
    tip: 'Balance the weight on two strings. The evaluator scores only the upper line.',
    text: 'A4+D4:4 B4+D4:4 C#5+D4:2 D5+D4:2 C#5+D4:2 B4+D4:2 A4+D4:4 F#4+D4:4 G4+D4:4 F#4+D4:4' }),
  western({ id: 'canon-double', title: 'Canon in D with double stops (performance version)', week: 22, bpm: 66, source: PD, category: 'song',
    tip: 'Theme on top, open strings underneath. Add vibrato to the top note only after intonation is clean.',
    text: 'F#5+A4:2~ E5+A4:2~ D5+A4:2~ C#5+A4:2~ B4+D4:2~ A4+D4:2~ B4+D4:2~ C#5+A4:2~ D5+A4:4~' }),
];

// ---------- copyrighted songs: preparation study + paste-your-own slot ----------

const slot = (id: string, wanted: string, artist: string, week: number, mode: 'sargam' | 'western', focus: string, bpm: number, text: string, scale: string, bars = 4): Piece => ({
  id, title: `Study for ${wanted}`, category: 'song', mode, week, bpm, bars: [bars], startBeat: 0,
  key: mode === 'western' ? 'D' : undefined, meter: mode === 'western' ? `${bars}/4` : undefined,
  notes: mode === 'western' ? parseWestern(text) : parseSargam(text),
  slot: { artist, wanted }, scale,
  tip: `Preparation study for: ${focus}. This is not the song's melody. Add your own licensed sheet music or sargam below and it will be rendered and scored.`,
  source: 'Original preparation study. The song itself is under copyright, so its melody is not included.',
});

// The studies are mechanical scale patterns on purpose, so none of them follows a song's melody.
const MAJOR = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'];
const upDown = (n: number) => [...Array(n).keys(), ...[...Array(n).keys()].reverse()];
const lilt = upDown(6).map((i) => `(${MAJOR[i]} ${MAJOR[i + 1]}:0.5)`).join(' ');
const pulses = upDown(5).map((i) => `${`${MAJOR[i]}:0.5 `.repeat(3)}${MAJOR[i]}:1.5>`).join(' ');
const singing = upDown(4).map((i) => `${MAJOR[i + 5]}:4~`).join(' ');

export const SLOTS: Piece[] = [
  slot('slot-tujhe-dekha', 'Tujhe Dekha To', 'Dilwale Dulhania Le Jayenge', 2, 'sargam', 'smooth slurred pairs', 68,
    "SR RG Gm mP | PD DN NS' S'- | S'N ND DP Pm | mG GR RS S-", 'Bilawal notes, Sa = D'),
  slot('slot-perfect', 'Perfect', 'Ed Sheeran', 3, 'western', 'a long-short lilt in slurred pairs', 66, lilt, 'D major', 3),
  slot('slot-kal-ho', 'Kal Ho Naa Ho', 'Kal Ho Naa Ho', 5, 'sargam', 'arpeggio leaps and stepwise return', 66,
    "S G P S' | S' N D P | R m D R' | R' S' N D | G P N G' | G' R' S' N | S' P G S | S - - -", 'Bilawal notes, Sa = D'),
  slot('slot-hallelujah', 'Hallelujah', 'Leonard Cohen', 7, 'western', 'repeated notes with a change of bow weight', 60, pulses, 'D major', 3),
  slot('slot-lag-ja-gale', 'Lag Ja Gale', 'Woh Kaun Thi', 9, 'sargam', 'meend into longer notes', 62,
    "S:2 ~R:2 R:2 ~G:2 G:2 ~m:2 m:2 ~P:2 P:2 ~m:2 m:2 ~G:2 G:2 ~R:2 R:2 ~S:2", 'Sa = D'),
  slot('slot-tum-hi-ho', 'Tum Hi Ho', 'Aashiqui 2', 11, 'sargam', 'sustained notes with vibrato in a minor colour', 60,
    "&S:2 &R:2 &g:2 &m:2 &P:2 &d:2 &n:2 &S':2 &S':2 &n:2 &d:2 &P:2 &m:2 &g:2 &R:2 &S:2", 'Asavari notes, Sa = D'),
  slot('slot-my-heart', 'My Heart Will Go On', 'James Horner / Titanic', 14, 'western', 'third-position singing tone with vibrato', 64, singing, 'D major'),
];

// ---------- Carnatic ----------

const MMG = 'Raga Mayamalavagowla (S r G m P d N), Adi tala. Traditional abhyasa exercise.';
const carnatic = (id: string, title: string, week: number, bpm: number, text: string, tip: string, source = MMG, taal = 'adi', bars = [4, 2, 2], category: Category = 'carnatic'): Piece => ({
  id, title, week, bpm, tip, source, taal, bars, startBeat: 0, mode: 'sargam', category, notes: parseSargam(text),
});

const janta = [0, 1, 2, 3, 4].flatMap((s) => [0, 1, 2, 3].flatMap((c) => [degree7(s + c), degree7(s + c)]));
function degree7(d: number) {
  const names = ['S', 'r', 'G', 'm', 'P', 'd', 'N'];
  return names[((d % 7) + 7) % 7] + (d >= 7 ? "'" : d < 0 ? ',' : '');
}
const seq = (cell: number[], starts: number[]) => starts.flatMap((s) => cell.map((c) => degree7(s + c))).join(' ');

export const CARNATIC: Piece[] = [
  carnatic('sarali-1', 'Sarali Varisai 1', 3, 60, "S r G m P d N S' S' N d P m G r S", 'Three speeds: one, two, then four swaras per beat, with the tala clapped by the metronome.'),
  carnatic('sarali-2', 'Sarali Varisai 2', 4, 60, "S r S r S r G m S r G m P d N S' S' N S' N S' N d P S' N d P m G r S", 'Keep the first finger anchored for r.'),
  carnatic('sarali-3', 'Sarali Varisai 3', 5, 60, "S r G S r G S r S r G m P d N S' S' N d S' N d S' N S' N d P m G r S", 'Low second finger and high third finger: hear the augmented gap r–G.'),
  carnatic('sarali-4', 'Sarali Varisai 4', 5, 66, "S r G m S r G m S r G m P d N S' S' N d P S' N d P S' N d P m G r S", 'Even bow division through the repeat.'),
  carnatic('sarali-5', 'Sarali Varisai 5', 6, 66, "S r G m P - S r S r G m P d N S' S' N d P m - S' N S' N d P m G r S", 'Hold the long note without pressing harder.'),
  carnatic('sarali-6', 'Sarali Varisai 6', 6, 66, "S r G m P d S r S r G m P d N S' S' N d P m G S' N S' N d P m G r S", 'Clean return from d to S.'),
  carnatic('janta-1', 'Janta Varisai 1 (paired notes)', 7, 60, "S S r r G G m m P P d d N N S' S' S' S' N N d d P P m m G G r r S S", 'The second note of each pair gets a small weight pulse without stopping the bow. This is the root of sphurita.'),
  carnatic('janta-2', 'Janta Varisai 2', 8, 60, janta.join(' '), 'Keep the finger down; articulate with the bow.'),
  carnatic('dhattu-1', 'Dhattu drill (skipping notes)', 9, 60, `${seq([0, 2, 1, 3, 2, 1, 0, 1], [0, 1, 2, 3, 4])} ${seq([0, -2, -1, -3, -2, -1, 0, -1], [7, 6, 5, 4, 3])}`, 'Prepare the next finger while the current one sounds.', 'Original skip-note pattern in the dhattu manner, Mayamalavagowla.'),
  carnatic('sphurita', 'Gamaka: Sphurita', 10, 56, "S !S r !r G !G m !m P !P d !d N !N S' !S' S' !S' N !N d !d P !P m !m G !G r !r S !S", 'On the second note, flick from just below by lifting the finger lightly and striking it back. The bow does not stop.', OWN),
  carnatic('alankaram-rupaka', 'Rupaka Tala Alankaram', 11, 66, `${seq([0, 1, 0, 1, 2, 3], [0, 1, 2, 3, 4])} ${seq([0, -1, 0, -1, -2, -3], [7, 6, 5, 4, 3])}`, 'Drutam (2) then laghu (4). Keep the clap count aloud while bowing slowly.', 'Traditional alankaram pattern, Mayamalavagowla.', 'rupakam', [2, 4]),
  carnatic('jaaru', 'Gamaka: Jaaru (slide)', 12, 52, "S:2 /G:2 S:2 /P:2 G:2 /d:2 P:2 /S':2 P:2 /G:2 m:2 /r:2 S:4", 'One finger, one continuous slide on one string. Start and land cleanly; the scorer judges the second half of each slid note.', OWN),
  carnatic('sri-gananatha', 'Geetham: Sri Gananatha (Malahari, Purandara Dasa)', 13, 66, "m P d S' S' r' r' S' d P m P r m P d m P d P m G r S S - r m G r S r G r S - r m P d m P d P m G r S S - r m G r S r G r S -", 'Your first composition: Sa r m P d, with G only on the way down.', 'Traditional geetham; swaras as printed in the NIOS Carnatic practical course and dhanyasy.org (from Ganamrutha Bodhini).', 'rupakam', [2, 4]),
  carnatic('kampita', 'Gamaka: Kampita (oscillation)', 14, 52, "S:2 *r:4 G:2 m:2 P:2 *d:4 N:2 S':4 N:2 *d:4 P:2 m:2 *G:4 r:2 S:4", 'Oscillate between the written note and the one above, in time, ending on the written pitch. Count two swings per beat first.', OWN),
  carnatic('nokku', 'Gamaka: Nokku (stress from above)', 16, 56, "S r %G m %P d %N S' %N d %P m %G r S:2", 'Lean into the marked note from the swara above with a quick weighted touch.', OWN),
];

// ---------- reading track ----------

export const READING: ReadingModule[] = [
  { id: 1, title: 'The treble staff and the open strings', drill: 'strings', example: 'G3:2 D4:2 A4:2 E5:2',
    points: ['Five lines, four spaces. The treble (G) clef curls around the second line from the bottom: that line is G4.', 'Lines from the bottom: E G B D F. Spaces: F A C E.', 'Violin landmarks: G3 sits under two ledger lines, D4 hangs just below the staff, A4 is the second space, E5 is the top space.'] },
  { id: 2, title: 'First-position notes, string by string', drill: 'notes', example: 'D4 E4 F#4 G4 A4 B4 C#5 D5',
    points: ['Each step line-to-space is the next finger.', 'D string: D (0), E (1), F# (2), G (3). A string: A (0), B (1), C# (2), D (3).', 'Ledger lines continue the staff: B3 and A3 live below it on the G string.'] },
  { id: 3, title: 'Note values: whole to eighth', drill: 'durations', example: 'A4:4 A4:2 A4:2 A4 A4 A4 A4 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:2',
    points: ['Whole = 4 beats, half = 2, quarter = 1, eighth = 1/2 in quarter-note time.', 'Open notehead: half or whole. Filled with stem: quarter. A flag or beam halves it.', 'Count aloud: 1 and 2 and.'] },
  { id: 4, title: 'Sixteenths, dots and rests', drill: 'rests', example: 'A4:1.5 A4:0.5 R A4 A4:0.25 A4:0.25 A4:0.25 A4:0.25 R A4:2',
    points: ['Two beams = sixteenth (1/4 beat).', 'A dot adds half the value again: dotted quarter = 1 1/2.', 'Each value has a rest of the same length. Stop the bow on the string for a rest.'] },
  { id: 5, title: 'Time signatures', drill: 'meter', example: 'D4 F#4 A4 D5:2 A4',
    points: ['Top number: beats per bar. Bottom number: which note is one beat.', '4/4 strong on 1 and 3. 3/4 waltz feel. 6/8 is two groups of three eighths.', 'Map to tala: Dadra is a 6-beat cycle (3+3); Keherwa is 8.'] },
  { id: 6, title: 'Key signatures', drill: 'keys', example: 'D4 E4 F#4 G4 A4 B4 C#5 D5',
    points: ['Sharps are added F C G D A E B; flats B E A D G C F.', 'Last sharp is a half step below the major key. Two sharps = D major or B minor.', 'With flats, the second-to-last flat names the major key.'] },
  { id: 7, title: 'Accidentals', drill: 'accidentals', example: 'D4 D#4 E4 F4 F#4 G4 Ab4 A4',
    points: ['Sharp raises a half step, flat lowers it, natural cancels.', 'An accidental lasts to the end of the bar for that line or space only.', 'Komal swaras appear as lowered scale degrees; tivra Ma as a raised fourth.'] },
  { id: 8, title: 'Bow markings and articulation', drill: 'bowing', example: 'D4n E4v (F#4 G4) A4. A4. A4> D4',
    points: ['Square bracket sign = down-bow; V = up-bow.', 'A slur joins notes in one bow. A tie joins two of the same pitch.', 'A dot over or under a note = staccato; > = accent.'] },
];

export const SUZUKI: { book: number; title: string; week: number }[] = [
  ...['Twinkle Variations', 'Lightly Row', 'Song of the Wind', 'Go Tell Aunt Rhody', 'O Come, Little Children', 'May Song', 'Long, Long Ago', 'Allegro', 'Perpetual Motion', 'Allegretto', 'Andantino', 'Etude', 'Minuet 1', 'Minuet 2', 'Minuet 3', 'The Happy Farmer', 'Gavotte (Gossec)']
    .map((title, i) => ({ book: 1, title, week: 2 + Math.floor(i / 2) })),
  ...['Chorus from Judas Maccabaeus', 'Musette', "Hunters' Chorus", 'Long, Long Ago with variation', 'Waltz (Brahms)', 'Bourrée (Handel)', 'The Two Grenadiers', "Witches' Dance", 'Gavotte from Mignon', 'Gavotte (Lully)', 'Minuet in G (Beethoven)', 'Minuet (Boccherini)']
    .map((title, i) => ({ book: 2, title, week: 11 + Math.floor(i / 3) })),
  ...['Gavotte (Martini)', 'Minuet (Bach)', 'Gavotte in G minor (Bach)', 'Humoresque (Dvořák)', 'Gavotte (Becker)', 'Gavotte in D major (Bach)', 'Bourrée (Bach)']
    .map((title, i) => ({ book: 3, title, week: 15 + Math.floor(i / 2) })),
  ...['Concerto No. 2, 3rd movement (Seitz)', 'Concerto No. 5, 1st movement (Seitz)', 'Concerto No. 5, 3rd movement (Seitz)', 'Concerto in A minor, 1st movement (Vivaldi)', 'Concerto in A minor, 3rd movement (Vivaldi)', 'Double Concerto in D minor, 1st movement, violin II (Bach)']
    .map((title, i) => ({ book: 4, title, week: 19 + i })),
];
