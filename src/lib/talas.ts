export interface Tala {
  id: string; name: string; beats: number; vibhags: number[];
  /** marker printed at the start of each vibhag */
  marks: string[]; bols?: string[]; group: 'Western' | 'Hindustani' | 'Carnatic';
}

export const TALAS: Tala[] = [
  { id: '4/4', name: '4/4', beats: 4, vibhags: [4], marks: ['1'], group: 'Western' },
  { id: '3/4', name: '3/4', beats: 3, vibhags: [3], marks: ['1'], group: 'Western' },
  { id: '2/4', name: '2/4', beats: 2, vibhags: [2], marks: ['1'], group: 'Western' },
  { id: '6/8', name: '6/8', beats: 6, vibhags: [3, 3], marks: ['1', '4'], group: 'Western' },
  { id: 'teentaal', name: 'Teentaal (16)', beats: 16, vibhags: [4, 4, 4, 4], marks: ['X', '2', '0', '3'], group: 'Hindustani',
    bols: 'Dha Dhin Dhin Dha Dha Dhin Dhin Dha Dha Tin Tin Ta Ta Dhin Dhin Dha'.split(' ') },
  { id: 'keherwa', name: 'Keherwa (8)', beats: 8, vibhags: [4, 4], marks: ['X', '0'], group: 'Hindustani',
    bols: 'Dha Ge Na Ti Na Ka Dhi Na'.split(' ') },
  { id: 'dadra', name: 'Dadra (6)', beats: 6, vibhags: [3, 3], marks: ['X', '0'], group: 'Hindustani',
    bols: 'Dha Dhi Na Dha Ti Na'.split(' ') },
  { id: 'rupak', name: 'Rupak (7)', beats: 7, vibhags: [3, 2, 2], marks: ['0', '2', '3'], group: 'Hindustani',
    bols: 'Tin Tin Na Dhi Na Dhi Na'.split(' ') },
  { id: 'tivra', name: 'Tivra (7)', beats: 7, vibhags: [3, 2, 2], marks: ['X', '2', '3'], group: 'Hindustani',
    bols: 'Dha Din Ta Tita Kata Gadi Gana'.split(' ') },
  { id: 'adi', name: 'Adi Tala (8)', beats: 8, vibhags: [4, 2, 2], marks: ['Clap', 'Clap', 'Clap'], group: 'Carnatic' },
  { id: 'rupakam', name: 'Rupaka Tala (6)', beats: 6, vibhags: [2, 4], marks: ['Clap', 'Clap'], group: 'Carnatic' },
];

export const tala = (id: string): Tala => TALAS.find((t) => t.id === id) ?? TALAS[0];
