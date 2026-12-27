// Persistence: small state in localStorage, audio recordings in IndexedDB.
import { useSyncExternalStore } from 'react';
import type { TakeResult } from './score.ts';
import type { Gate, Note } from './types.ts';

export interface Take {
  id: string;
  pieceId: string;
  date: string;
  bpm: number;
  saMidi: number;
  /** seconds into the recording where beat 1 was expected (0 for uploads) */
  origin: number;
  result: TakeResult;
}

export interface State {
  settings: {
    saMidi: number; a4: number; just: boolean; theme: 'parchment' | 'studio';
    noteNames: 'off' | 'western' | 'sargam'; startDate: string; unlockAll: boolean;
  };
  week: number;
  takes: Take[];
  /** date (YYYY-MM-DD) -> completed segment keys "week:index" */
  practice: Record<string, string[]>;
  drills: Record<string, { right: number; total: number }>;
  checks: string[];
  custom: Record<string, { notes: Note[]; text: string; mode: 'sargam' | 'western' }>;
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const KEY = 'violin-mastery:v1';
const fresh = (): State => ({
  settings: { saMidi: 62, a4: 440, just: false, theme: 'parchment', noteNames: 'western', startDate: today(), unlockAll: false },
  week: 1, takes: [], practice: {}, drills: {}, checks: [], custom: {},
});

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<State>;
      const base = fresh();
      return { ...base, ...s, settings: { ...base.settings, ...s.settings } };
    }
  } catch (e) {
    console.error('Saved progress could not be read', e);
  }
  return fresh();
}

let state = load();
const listeners = new Set<() => void>();
export let saveError: string | null = null;

export function update(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveError = null;
  } catch {
    saveError = 'Progress could not be saved: browser storage is full or blocked.';
  }
  listeners.forEach((l) => l());
}

export const useStore = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state);

export const setSettings = (patch: Partial<State['settings']>) => update((s) => ({ settings: { ...s.settings, ...patch } }));

export const bestTake = (takes: Take[], pieceId: string): Take | undefined =>
  takes.filter((t) => t.pieceId === pieceId).sort((a, b) => b.result.efficiency - a.result.efficiency)[0];

export const passesGate = (takes: Take[], g: Gate) =>
  takes.some((t) => t.pieceId === g.pieceId && t.bpm >= g.bpm && t.result.pitch >= g.pitch && t.result.efficiency >= g.score);

// ---------- recordings ----------

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('violin-mastery', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('audio');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction('audio', mode);
    const req = run(t.objectStore('audio'));
    t.oncomplete = () => { d.close(); resolve(req.result); };
    t.onerror = t.onabort = () => { d.close(); reject(t.error); };
  });
}

export const saveAudio = (id: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, id));
export const loadAudio = (id: string) => tx<Blob | undefined>('readonly', (s) => s.get(id));
export const deleteAudio = (id: string) => tx('readwrite', (s) => s.delete(id));
