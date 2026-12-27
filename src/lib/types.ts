export type Ornament = 'meend' | 'kan' | 'kampita' | 'nokku' | 'jaaru' | 'sphurita' | 'vibrato';

export interface Note {
  /** sargam pieces: semitones from madhya Sa. western pieces: MIDI number. null = rest. */
  n: number | null;
  /** duration in beats (quarter note / matra) */
  d: number;
  orn?: Ornament;
  slur?: 'start' | 'end';
  stacc?: boolean;
  accent?: boolean;
  bow?: 'down' | 'up';
  /** number of equal units in the beat this note belongs to (3 = triplet) */
  tup?: number;
  /** second voice for double stops (not pitch-scored) */
  dbl?: number;
}

export type Category =
  | 'tone' | 'alankar' | 'raga' | 'bowing' | 'carnatic' | 'western' | 'song' | 'reading';

export interface Piece {
  id: string;
  title: string;
  category: Category;
  mode: 'sargam' | 'western';
  week: number;
  bpm: number;
  /** bar lengths in beats, repeating */
  bars: number[];
  /** beats already elapsed in the cycle when the first note sounds */
  startBeat: number;
  meter?: string;
  taal?: string;
  /** western key signature, e.g. "D" or "Am" */
  key?: string;
  notes: Note[];
  tip: string;
  source: string;
  /** PDF page of Tantu Lipi this was transcribed from */
  tantuPage?: number;
  ragaId?: string;
  /** lets the user paste their own notation (copyrighted repertoire) */
  slot?: { artist: string; wanted: string };
  scale?: string;
}

export interface Gate { pieceId: string; pitch: number; score: number; bpm: number }

export interface Segment { block: 'Tone & Scales' | 'Sight Reading' | 'Technique' | 'Raga & Etude' | 'Song'; minutes: number; focus: string; pieceIds: string[] }

export interface Week {
  week: number; phase: number; title: string; goal: string; checkpoint: string;
  gate: Gate; segments: Segment[]; readingModule: number; suzuki: string;
}

export interface Raga {
  id: string; name: string; hindi: string; thaat: string; pages: [number, number];
  aroha: string; avroha: string; pakad: string; note?: string; bookYear?: string;
}

export interface ReadingModule { id: number; title: string; points: string[]; drill: 'strings' | 'notes' | 'durations' | 'rests' | 'keys' | 'meter' | 'accidentals' | 'bowing'; example: string }

export interface Curriculum {
  phases: { phase: number; name: string; weeks: string; outcome: string }[];
  weeks: Week[];
  pieces: Piece[];
  ragas: Raga[];
  thaats: { name: string; old: string; swaras: string }[];
  reading: ReadingModule[];
}
