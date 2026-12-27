// Transcribed from the scanned notebook "Tantu Lipi" (Kirti Vyas; writing help Malika Tiwari),
// based on the IKSVV Khairagarh diploma syllabus. `page` is the PDF page; the printed page is page - 3.
// Swara letters: S r R g G m M P d D n N (lower case komal, M tivra). ' taar, , mandra, - sustain.
import type { Raga } from '../../src/lib/types.ts';

export const THAATS = [
  { name: 'Bilawal', old: 'Dheerashankarabharana', swaras: 'S R G m P D N' },
  { name: 'Kalyan', old: 'Mechakalyani', swaras: 'S R G M P D N' },
  { name: 'Khamaj', old: 'Harikambhoji', swaras: 'S R G m P D n' },
  { name: 'Kafi', old: 'Kharaharapriya', swaras: 'S R g m P D n' },
  { name: 'Bhairav', old: 'Mayamalavagowla', swaras: 'S r G m P d N' },
  { name: 'Purvi', old: 'Kamavardhini', swaras: 'S r G M P d N' },
  { name: 'Marwa', old: 'Gamanashrama', swaras: 'S r G M P D N' },
  { name: 'Asavari', old: 'Natabhairavi', swaras: 'S R g m P d n' },
  { name: 'Bhairavi', old: 'Hanumatodi', swaras: 'S r g m P d n' },
  { name: 'Todi', old: 'Shubhapantuvarali', swaras: 'S r g M P d N' },
];

const raga = (
  id: string, name: string, hindi: string, thaat: string, from: number, to: number,
  aroha: string, avroha: string, pakad: string, extra: Partial<Raga> = {},
): Raga => ({ id, name, hindi, thaat, pages: [from, to], aroha, avroha, pakad, ...extra });

export const RAGAS: Raga[] = [
  raga('yaman', 'Yaman', 'यमन', 'Kalyan', 19, 22, "S R G M P D N S'", "S' N D P M G R S", 'N, R G R S P M G R S'),
  raga('bhupali', 'Bhupali', 'भूपाली', 'Kalyan', 23, 25, "S R G P D S'", "S' D P G R S", 'G R S D, S R G P G D P G R S'),
  raga('bhairav', 'Bhairav', 'भैरव', 'Bhairav', 26, 28, "S r G m P d N S'", "S' N d P m G r S", 'S G m P d P'),
  raga('khamaj', 'Khamaj', 'खमाज', 'Khamaj', 29, 31, "S G m P D N S'", "S' n D P m G R S", 'n D m P D m G'),
  raga('kafi', 'Kafi', 'काफी', 'Kafi', 32, 34, "S R g m P D n S'", "S' n D P m g R S", 'S S R R g g m m P', { note: 'The antara on p.32 writes one Ni without the komal line (shuddha Ni touch).' }),
  raga('bilawal', 'Alhaiya Bilawal', 'अल्हैया बिलावल', 'Bilawal', 35, 37, "S R G R G P D N D N S'", "S' N D P D n D P m G m R S", "G R G P D N S'", { note: 'One cell of the second sthayi line on p.35 is whited out and rewritten; check it on the scan.' }),
  raga('durga', 'Durga', 'दुर्गा', 'Bilawal', 38, 41, "S R m P D S'", "S' D P m R S", 'S P m P D m R S'),
  raga('brindavani', 'Brindavani Sarang', 'बिंद्रावनी सारंग', 'Kafi', 42, 44, "S R m P N S'", "S' n P m R S", 'N, S R m R P m R S'),
  raga('des', 'Des', 'देस', 'Khamaj', 45, 48, "S R m P N S'", "S' n D P m G R G S", 'R m P n D P P D m G R G S'),
  raga('hamir', 'Hamir', 'हमीर', 'Kalyan', 49, 51, "S R S G m D N D S'", "S' N D P M P D P G m R S", 'S R S G m D', { note: 'The composition on p.49 is corrected and crossed through in the notebook; read it from the scan.' }),
  raga('kedar', 'Kedar', 'केदार', 'Kalyan', 52, 55, "S m m P D P N D S'", "S' N D P M P D P m G m R S", 'S m m P D P m P m R S', { note: 'The sargam on p.52 is overwritten in a second ink; read it from the scan.' }),
  raga('bageshri', 'Bageshri', 'बागेश्री', 'Kafi', 56, 64, "S n, D, n, S m g m D n S'", "S' n D m g m g R S", 'S n, D, S m D n D m g R S', { note: 'The first sargam on p.56 is crossed out in the notebook; read the compositions from the scans.' }),
  raga('bhimpalasi', 'Bhimpalasi', 'भीमपलासी', 'Kafi', 65, 67, "n, S g m P n S'", "S' n D P m g R S", 'n, S m m g P m g m g R S'),
  raga('asavari', 'Asavari', 'आसावरी', 'Asavari', 68, 70, "S R m P d S'", "S' n d P m g R S", 'R m P n d P', { note: 'Page 68 adds a second version in red ink under the first. The app follows the first (blue) writing.' }),
  raga('bhairavi', 'Bhairavi', 'भैरवी', 'Bhairavi', 71, 72, "S r g m P d n S'", "S' n d P m g r S", 'm g S r S d, n, S', { note: 'The notebook adds that the shuddha forms are sometimes touched.' }),
  raga('malkauns', 'Malkauns', 'मालकौंस', 'Bhairavi', 73, 76, "n, S g m d n S'", "S' n d m g m g S", 'm g m d n d m g S', { bookYear: '5th year' }),
  raga('bihag', 'Bihag', 'बिहाग', 'Bilawal', 77, 81, "S G m P N S'", "S' N D P m G R S", 'N, S G m P G m G R S', { bookYear: '5th year' }),
  raga('bahar', 'Bahar', 'बहार', 'Kafi', 82, 86, "S m m P g m D N S'", "S' n P m P g m R S", "m P g m n D N S'", { bookYear: '5th year' }),
  raga('ramkali', 'Ramkali', 'रामकली', 'Bhairav', 87, 91, "S G m P d N S'", "S' N d P M P d n d P G m r S", 'd P M P d n d P G m r S', { bookYear: '5th year', note: 'On p.87 check the octave of Ga in the second sthayi line and the first antara Ga of the last line: the dots in the notebook look inconsistent.' }),
  raga('purvi', 'Purvi', 'पूर्वी', 'Purvi', 92, 95, "S r G M P d N S'", "S' N d P M G r S", 'N, S r G m G M G r G r S', { bookYear: '5th year', note: 'The opening Ni of the pakad has no octave dot on p.92; it is typed as mandra.' }),
  raga('marwa', 'Marwa', 'मारवा', 'Marwa', 96, 98, "S r G M D N S'", "S' N D M G r S", 'D M G r G r N, D, S', { bookYear: '5th year' }),
  raga('jaunpuri', 'Jaunpuri', 'जौनपुरी', 'Asavari', 99, 101, "S R m P d n S'", "S' n d P m g R S", 'R m P n d P', { bookYear: '5th year' }),
  raga('kamod', 'Kamod', 'कामोद', 'Kalyan', 102, 104, "S R P M P D P N D S'", "S' N D P M P D P G m P G m R S", 'R P M P D P G m P G m R S', { bookYear: '6th year', note: 'The gat on p.102 carries a second version in red ink; read it from the scan.' }),
  raga('puriya-dhanashri', 'Puriya Dhanashri', 'पूरियाधनाश्री', 'Purvi', 105, 110, "N, r G M P d P N S'", "r' N d P M G M r G r S", 'N, r G M P d P M G M r G d M G r S', { bookYear: '6th year', note: 'The opening Ni has no octave dot on p.105; it is typed as mandra so the phrase rises into komal Re.' }),
  raga('jaijaiwanti', 'Jaijaiwanti', 'जैजैवंती', 'Khamaj', 111, 117, "S R R R g R S n, D, P, R G m P N S'", "S' n D P D m R g R S", 'R g R S n, D, P, R', { bookYear: '6th year' }),
  raga('lalit', 'Lalit', 'ललित', 'Marwa', 118, 120, "N, r G m M m G M d N S'", "S' N d M d M m G M G r S", 'N, r G m M m G M G r S', { bookYear: '6th year', note: 'The opening Ni of the aroha, pakad and gat has no octave dot on p.118; it is typed as mandra.' }),
  raga('puriya', 'Puriya', 'पूरिया', 'Marwa', 121, 123, "N, r S G M D N r' S'", "S' N D M G r S", 'G N, r S N, D, N, M, D, r S', { bookYear: '6th year', note: 'The last line of the antara on p.121 has a Ma without the tivra stroke; it is typed as tivra.' }),
  raga('chhayanat', 'Chhayanat', 'छायानट', 'Kalyan', 124, 126, "S R G m P N D S'", "S' N D P M P D P G m R S", 'P R G m P m G m R S', { bookYear: '6th year', note: 'Page 124 writes komal Ni once in the antara.' }),
  raga('basant', 'Basant', 'बसंत', 'Purvi', 127, 130, "S G M d r' S'", "r' N d P M G M G M d M G r S", "M d r' S' r' N d P M G M G", { bookYear: '6th year' }),
  raga('tilak-kamod', 'Tilak Kamod', 'तिलक कामोद', 'Khamaj', 131, 136, "S R G S R m P D m P S'", "S' P D m G S R G S N,", 'P, N, S R G R P m G S N,', { bookYear: '6th year' }),
  raga('todi', 'Todi', 'तोड़ी', 'Todi', 137, 139, "S r g M P d N S'", "S' N d P M g r S", 'g r S N, S r g M g r g r S', { bookYear: '6th year' }),
];

/** Sargam compositions, transcribed from the clean (uncorrected) pages. start = beats before sam. */
export interface Composition { id: string; ragaId: string; title: string; page: number; taal: string; start: number; text: string }
const comp = (ragaId: string, part: string, page: number, start: number, text: string, taal = 'teentaal'): Composition => ({
  id: `${ragaId}-${part.replace(/\s*\(.*\)/, '').toLowerCase().replace(/\W+/g, '-')}`, ragaId, title: part, page, taal, start, text,
});

export const COMPOSITIONS: Composition[] = [
  comp('yaman', 'Sargam Sthayi', 19, 8, "N D - P | M P G M | P - - - | P M G R | S R G R | G M P D | P M G R | G R S - | N, R G M | P D N S' | R' S' N D | P M G M"),
  comp('yaman', 'Sargam Antara', 19, 8, "G G P D | P S' - S' | N R' G' R' | S' N D P | G' R' S' N | D P N D | P M G R | G R S - | N, R G M | P D N S' | R' S' N D | P M G M"),
  comp('yaman', 'Second Sargam', 20, 8, "S G R G | - M G M | P - P M | G R S N, | D, N, D, N, | R S N, R | G M P M | G R S N, | P - P M | P D N S' | N D P M | G M G M | M N D N | P D M P | G M P M | G R S N,"),
  comp('yaman', 'Saral Gat', 22, 8, "N D P M | G R G M | P M G R | G R S S | N, D, N, R | G R G M | G M P M | G R S S | P M G M | D N D N | S' N D N | R' G' R' S' | G' R' S' N | D P N D | P M G R | G R S S"),
  comp('yaman', 'Taans', 21, 8, "S G R G - M G M N,R GR SS N,R GM PM GR S- S G R G - M G M N,R GM PD ND PM GR GR S- S G R G - M G M N,R GM PD NS' ND PM GR S- S G R G N,R GM PD NS' R'G' R'S' ND PM PM GR GR S-"),
  comp('bhupali', 'Sargam Sthayi', 23, 8, "S' S' D P | G R S R | G - P G | D P G - | G P D S' | R' S' D P | S' P D P | G R S -"),
  comp('bhupali', 'Sargam Antara', 23, 8, "G G P D | P S' - S' | D D S' R' | G' R' S' D | G' G' R' S' | R' R' S' D | S' S' D P | G R S -"),
  comp('bhupali', 'Taans', 24, 8, "S' S' D P G R S R SR GR SS SR GP GR GR S- S' S' D P G R S R SR GP DS' DP GP GR GR S- S' S' D P G R S R GP DS' R'S' DP GP DP GR S- S' S' D P SR GP DS' R'G' R'S' DS' DP GR GP DP GR S-"),
  comp('bhairav', 'Sargam Sthayi', 26, 8, "S N, S G | - m P P | d - P G | mP Gm r S | d, d, N, S | - S N, S | r - S G | mP Gm r S"),
  comp('bhairav', 'Sargam Antara', 26, 8, "m m P P | d d N N | S' - N S' | r' r' S' - | G' m' r' S' | - N d P | S' N d P | mP Gm r S"),
  comp('bhairav', 'Taans', 27, 8, "S N, S G - m P P Gm rS N,S Gm PP Gm rS N,S S N, S G - m P P N,S Gm dP Gm PP Gm rS N,S S N, S G - m P P Gm Pd Nd Pm Gm PG mG rS S N, S G - m P P Gm Pd NS' r'S' Nd Pm Gr S-"),
  comp('khamaj', 'Sargam Sthayi', 29, 0, "G G S G | m P G m | n D - m | P D - m | G - - - | D N S' - | S' n D P | m G R S"),
  comp('khamaj', 'Sargam Antara', 29, 0, "G m D N | S' - N S' | S' G' m' G' | N N S' - | S' R' S' n | D n D P | D m P G | m G R S | N, S G m | P G - m | n D - m | P D - m | G - - - | D N S' - | S' n D P | m G R S"),
  comp('kafi', 'Sargam Sthayi', 32, 8, "S R R g | - m P m | P - P m | g R S n, | S R R g | - m P m | P - P m | P D n S' | n D P m | g g R R | R P m P | m g R S"),
  comp('kafi', 'Sargam Antara', 32, 8, "P - P D | m P n S' | R' g' R' S' | R' N S' - | n - D P | P D P m | P - - m | P D n S' | n D P m | g g R R | R P m P | m g R S"),
  comp('bilawal', 'Sargam Sthayi', 35, 12, "G P D N | S' - S' N | D n D P | m G R R | G P m G | m R S R' | S' N D P | m G R R"),
  comp('bilawal', 'Sargam Antara', 35, 12, "P P D N | S' - S' S' | S' R' G' m' | R' R' S' - | G' R' S' N | D n D P | S' N D P | m G R R"),
  comp('durga', 'Sargam Sthayi', 38, 8, "S P P P | D m P D | S' D - P | m R - S | D, S D, R | R S D, S | S' D R' S' | D P m P"),
  comp('durga', 'Sargam Antara', 38, 8, "D m P D | S' - R' S' | D S' R' S' | D P m P | m' m' R' S' | R' S' D P | m P D P | m R - S"),
  comp('brindavani', 'Sargam Sthayi', 42, 3, "n n | P m | R R S | N, S | R S | R - R | N, N, | S - | P, N, S | R m | P m | R R S", 'tivra'),
  comp('brindavani', 'Sargam Antara', 42, 3, "m m | P P | N - N | S' - | S' - | N R' S' | N S' | R' m' | R' R' S' | N S' | R' S' | n n P | m P | S' - | n P m | R - | P m | R R S", 'tivra'),
  comp('des', 'Sargam Sthayi', 45, 8, "PN S'R' S'n DP | mG RS N,S RS | R - m P | N N S' - | P R'R' S' R' | S' nn D P | m PP D m | G N, - S"),
  comp('des', 'Sargam Antara', 45, 8, "m mm P P | N NN S' S' | R' G'G' R' m' | G' N - S' | N S'S' R' n | - DD P D | m GG R G | S RR N, S"),
  comp('bhimpalasi', 'Sargam Sthayi', 65, 8, "S mm g R | S RR n, S | m - m P | g mg R S | g mm P n | D PP m P | g mm PP mm | g- gR -R S-"),
  comp('bhimpalasi', 'Sargam Antara', 65, 8, "m mm P g | gg m P n | S' - n S' | m' g'g' R' S' | g' R'R' S' n | D PP m P | g mm PP mm | g- gR -R S-"),
  comp('asavari', 'Sargam Sthayi', 68, 12, "R mm P S' | d - P P | m PP d P | g- gR -R S- | R n,n, d, P, | d, d,d, S S | R mm Pd mP | g- gR -R S-"),
  comp('asavari', 'Sargam Antara', 68, 12, "m PP d d | S' - S' S' | d S'S' R' g' | R' nn d P | d g'g' R' S' | R' nn d P | m PP d P | g- gR -R S-"),
  comp('bhairavi', 'Sargam Sthayi', 71, 8, "S d P d | m P g m | n d - S | - r g m | g r S - | d, n, S r | n, S m m | g g r S"),
  comp('bhairavi', 'Sargam Antara', 71, 8, "n, S g m | d m d n | S' - S' - | g' g' r' S' | n S' g' m' | P' g' - m' | g' r' S' - | g' g' r' S' | S' S' n n | d d P P | m m g g | r r S -"),
  comp('malkauns', 'Gat Sthayi', 73, 8, "S mm g m | - S' n S' | d - n d | m g S n, | d, d,d, n, n, | S - n, S | g mm d m | g mm g S"),
  comp('malkauns', 'Gat Antara', 73, 8, "g gg m m | d dd n n | S' - n S' | g' m'm' g' S' | m' g'g' S' n | g' S'S' n d | S' nn d m | g mm g S"),
  comp('bahar', 'Gat Sthayi', 82, 0, "n n P | m P | g m | D - N | S' R' | N S' | N S' R' | N S' | n P | g g m | R R | S - | S m m | P P | g m | D - N | S' R' | N S'", 'rupak'),
  comp('bahar', 'Gat Antara', 82, 0, "m m P | g g | m m | n D N | S' R' | N S' | g' g' m' | R' R' | S' - | N - S' | n P | g m | S m m | P P | g m | D - N | S' R' | N S'", 'rupak'),
  comp('ramkali', 'Gat Sthayi', 87, 8, "G mm n d | P dd M P | d P - m | - PP G m | G GG m G | r rr G m | P GG m G | r SS N, S"),
  comp('ramkali', 'Gat Antara', 87, 8, "m mm P P | d dd N N | S' S'S' N S' | r' r' S' - | G r'r' S' N | d nn d P | M PP d P | G mm r S"),
  comp('marwa', 'Gat Sthayi', 96, 8, "M G r S | - S N, S | D, - S N, | r r S - | r r G - | M M D - | N D M G | M G r S"),
  comp('marwa', 'Gat Antara', 96, 8, "M M G G | M M D D | S' - S' - | N r' S' - | N r' N D | M D M G | r - D M | G r S -"),
  comp('jaunpuri', 'Sargam Sthayi', 99, 8, "Pd nS' d P | - d m P | g - R S | R m P - | d m P - | n d P P | g - R S | R R S - | R m P d | - n S' R' | g' R'R' S' R' | n S' d P"),
  comp('jaunpuri', 'Sargam Antara', 99, 8, "m PP d d | n n S' - | d n S'R' g' | R' S' d P | g' R'R' S' R' | n S'S' d P | m PP d P | g R - S"),
  comp('lalit', 'Gat Sthayi', 118, 0, "N, - r G | m - m - | m M m M | G r - G | - d - M | m - - d | - M m - | - S' N S' | N r' N d | M d M m | G r G M | G- Gr -r S-"),
  comp('lalit', 'Gat Antara', 118, 0, "N r' N d | M d M m | M d M dN | S' S' S' - | N r' N d | M d M m | G' r' S' N | -r' N d M | r'- r'N -N d- | N- Nd -d m- | G r G M | G- Gr -r S-"),
  comp('puriya', 'Sargam Sthayi', 121, 8, "M - G r | N, r S - | S - N, D, | N, r G - | M M G - | M M D - | N D M G | M G r S"),
  comp('puriya', 'Sargam Antara', 121, 8, "M G G M | - D N D | S' - S' - | N r' S' - | N r' G' N | r' N D M | N D M G | M G r S"),
  comp('chhayanat', 'Sargam Sthayi', 124, 8, "D DD P P | R GG m P | m GG m R | S RR S S | S RR S S | D, D,D, P, P, | R GG m P | G mm R S"),
  comp('chhayanat', 'Sargam Antara', 124, 8, "P PP S' S' | S' R'R' S' S' | R' G'G' m' R' | S' R'R' S' S' | S' R'R' S' D | nn P R G | m PP G m | R RR S S"),
  comp('todi', 'Shehnai Gat Sthayi (Ustad Bismillah Khan)', 137, 8, "S gg S g | - PP M P | d - M g | r gg r S | d, d,d, N, S | - S N, S | r - S g | M gg r S"),
  comp('todi', 'Shehnai Gat Antara (Ustad Bismillah Khan)', 137, 8, "M MM g g | M M d d | S' - N S' | r' - S' - | g' - r' - | S' - N d | N d M g | r gg r S"),
];

/** Alap from p.77: each swara is held; dotted gaps in the notebook mean "stay on the note". */
export const BIHAG_ALAP = {
  page: 77,
  text: 'S:3 ~G:3 ~m:2 ~G:2 ~R:2 ~S:4 N,:2 S:2 N,:2 ~P,:3 N,:2 N,:2 S:2 m:2 ~G:3 ~R:2 S:4 N,:1 S:2 G:2 m:1 P:3 M:1 ~P:3 G:1 m:1 ~G:3 S:2 m:2 ~G:3 P:1 M:1 G:1 m:1 ~G:3 ~R:2 S:4',
};

// ---------- Alankars (pp.8-13), murchana (pp.13-14), bols (pp.15-16), bowing (pp.17-18) ----------

const CH = ['S', 'R', 'G', 'm', 'P', 'D', 'N'];
/** scale degree (0 = madhya Sa, 7 = taar Sa, -1 = mandra Ni) to a sargam token */
export const degree = (d: number) => {
  const i = ((d % 7) + 7) % 7;
  const o = Math.floor(d / 7);
  return CH[i] + (o > 0 ? "'".repeat(o) : ','.repeat(-o));
};
const range = (a: number, b: number) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + (b >= a ? i : -i));
const cells = (cell: number[], starts: number[]) => starts.flatMap((s) => cell.map((c) => degree(s + c)));
const alankar = (asc: number[], ascStarts: [number, number], desc: number[], descStarts: [number, number]) =>
  [...cells(asc, range(...ascStarts)), ...cells(desc, range(...descStarts))].join(' ');

const pyramid = () => {
  const up = range(0, 7).flatMap((k) => [...range(0, k), ...(k ? range(k - 1, 0) : [])].map(degree));
  const down = range(0, 7).flatMap((k) => [...range(7, 7 - k), ...(k ? range(8 - k, 7) : [])].map(degree));
  return [...up, ...down].join(' ');
};

const chromaticPairs = () => {
  const up = ['r', 'R', 'g', 'G', 'm', 'M', 'P', 'd', 'D', 'n', 'N', "S'"].flatMap((x) => ['S', x]);
  const down = ['N', 'n', 'D', 'd', 'P', 'M', 'm', 'G', 'g', 'R', 'r', 'S'].flatMap((x) => ["S'", x]);
  return [...up, ...down].join(' ');
};

export interface Drill { n: number; page: number; text: string; bars: number }
const a = (n: number, page: number, text: string, bars: number): Drill => ({ n, page, text, bars });

export const ALANKARS: Drill[] = [
  a(1, 8, alankar([0], [0, 7], [0], [7, 0]), 4),
  a(2, 8, alankar([0, 0], [0, 7], [0, 0], [7, 0]), 4),
  a(3, 8, alankar([0, 0, 0], [0, 7], [0, 0, 0], [7, 0]), 3),
  a(4, 8, alankar([0, 0, 0, 0], [0, 7], [0, 0, 0, 0], [7, 0]), 4),
  a(5, 8, alankar([0, 1, 0], [0, 7], [0, 1, 0], [7, 0]), 3),
  a(6, 8, alankar([0, 1, 2], [0, 5], [0, -1, -2], [7, 2]), 3),
  a(7, 9, alankar([0, 1, 2, 3], [0, 4], [0, -1, -2, -3], [7, 3]), 4),
  a(8, 9, alankar([0, 1, 2, 3, 4], [0, 3], [0, -1, -2, -3, -4], [7, 4]), 5),
  a(9, 9, alankar([0, 2], [0, 5], [0, -2], [7, 2]), 4),
  a(10, 9, alankar([0, 3], [0, 4], [0, -3], [7, 3]), 4),
  a(11, 9, alankar([0, 4], [0, 3], [0, -4], [7, 4]), 4),
  a(12, 9, alankar([0, 1], [0, 6], [0, -1], [7, 1]), 4),
  a(13, 10, pyramid(), 4),
  a(14, 10, alankar([0, 1, 0, 1, 2], [0, 5], [0, -1, 0, -1, -2], [7, 2]), 5),
  a(15, 10, alankar([0, 1, 2, 0, 1, 2, 3], [0, 4], [0, -1, -2, 0, -1, -2, -3], [7, 3]), 7),
  a(16, 10, alankar([0, 1, 0, 1, 2, 0, 1, 2, 3], [0, 4], [0, -1, 0, -1, -2, 0, -1, -2, -3], [7, 3]), 9),
  a(17, 11, alankar([1, 0, -1, 0], [0, 7], [-1, 0, 1, 0], [7, 0]), 4),
  a(18, 11, alankar([0, 2, 1, 0], [0, 7], [0, 2, 1, 0], [7, 0]), 4),
  a(19, 11, alankar([0, 1, 1, 0, 1, 1, 0, 1], [0, 6], [0, 1, 1, 0, 1, 1, 0, 1], [6, -1]), 4),
  a(20, 11, alankar([0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1], [0, 6], [0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1], [6, -1]), 4),
  a(21, 12, [...range(1, 7).flatMap((x) => ['S', degree(x)]), ...range(6, 0).flatMap((x) => ["S'", degree(x)])].join(' '), 4),
  a(22, 12, alankar([2, 1, 2, 1, 0], [0, 7], [2, 1, 2, 1, 0], [7, 0]), 5),
  a(23, 12, chromaticPairs(), 4),
  a(24, 12, alankar([0, 1, 0, 2, 1, 0], [0, 7], [0, 1, 0, 2, 1, 0], [7, 0]), 6),
];

/** Murchana / non-stop alankar: eight swaras up and back from a moving starting note. */
export const MURCHANA: Drill = a(
  1, 13,
  [-3, -2, -1, 0, 1, 2, 3, 4, 3, 2, 1, 0, -1, -2, -3, -4]
    .flatMap((s) => [...range(s, s + 7), ...range(s + 7, s)].map(degree))
    .join(' '),
  4,
);

export const BOLS: (Drill & { bols: string })[] = [
  { n: 1, page: 15, bars: 4, bols: 'Da Ra Da Ra | Da Ra Da Ra', text: "S R G m P D N S'" },
  { n: 2, page: 15, bars: 4, bols: 'Da Diri Da Ra | Da Diri Da Ra', text: "S RR G m P DD N S'" },
  { n: 3, page: 15, bars: 4, bols: 'Diri Da Da Ra', text: 'SS R G m' },
  { n: 4, page: 15, bars: 4, bols: 'Da Ra Diri Da | Da Ra Diri Da', text: "S R GG m P D NN S'" },
  { n: 5, page: 15, bars: 4, bols: 'Da Ra Da Diri', text: 'S R G mm' },
  { n: 6, page: 15, bars: 4, bols: 'Diri Diri Da Ra | Diri Diri Da Ra', text: "SS RR G m PP DD N S'" },
  { n: 7, page: 16, bars: 4, bols: 'Da Diri Da Diri | Da Diri Da Diri', text: "S RR G mm P DD N S'S'" },
  { n: 8, page: 16, bars: 4, bols: 'Diri Da Diri Da | Diri Da Diri Da', text: "SS R GG m PP D NN S'" },
  { n: 9, page: 16, bars: 4, bols: 'Da Diri Da Ra | -Ra Da Da Ra', text: "S RG m P -P D N S' S' ND P m -m G R S" },
  { n: 10, page: 16, bars: 4, bols: 'Da- RDa -R Da- | Da- RDa -R Da-', text: "S- RG -G m- P- DN -N S'- S'- ND -D P- m- GR -R S-" },
];

/** Bowing pyramid: the same octave with 1, 2, 3, 4, 8 and 16 swaras to one bow. */
export const BOWING = [1, 2, 3, 4, 8, 16].map((perBow, i) => ({
  n: i + 1,
  page: i < 4 ? 17 : 18,
  perBow,
}));
