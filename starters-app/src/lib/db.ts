import type { Attempt, SessionRec, Settings } from '../types';

export const DEFAULT_SETTINGS: Settings = { minutes: { vocab: 5, listening: 8, reading_writing: 8, speaking: 5, review: 5 }, volume: 1, rate: 0.85 };
const DB = 'starters-db', VER = 1;
let dbp: Promise<IDBDatabase> | null = null;
const mem: { attempts: Attempt[]; sessions: SessionRec[]; kv: Record<string, unknown> } = { attempts: [], sessions: [], kv: {} };
export let storageMode: 'indexeddb' | 'memory' = 'indexeddb';

function open(): Promise<IDBDatabase> {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('no idb'));
    const rq = indexedDB.open(DB, VER);
    rq.onupgradeneeded = () => {
      const d = rq.result;
      d.createObjectStore('attempts', { keyPath: 'id', autoIncrement: true });
      d.createObjectStore('sessions', { keyPath: 'id' });
      d.createObjectStore('kv');
    };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
  dbp.catch(() => { storageMode = 'memory'; });
  return dbp;
}
async function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await open();
  return new Promise((res, rej) => { const rq = fn(d.transaction(store, mode).objectStore(store)); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); });
}
export async function addAttempts(list: Attempt[]): Promise<void> {
  try { for (const a of list) await tx('attempts', 'readwrite', (s) => s.add(a)); } catch { storageMode = 'memory'; mem.attempts.push(...list); }
}
export async function getAttempts(): Promise<Attempt[]> {
  try { return await tx<Attempt[]>('attempts', 'readonly', (s) => s.getAll()); } catch { storageMode = 'memory'; return mem.attempts; }
}
export async function putSession(s: SessionRec): Promise<void> {
  try { await tx('sessions', 'readwrite', (st) => st.put(s)); } catch { storageMode = 'memory'; mem.sessions.push(s); }
}
export async function getSessions(): Promise<SessionRec[]> {
  try { return await tx<SessionRec[]>('sessions', 'readonly', (s) => s.getAll()); } catch { storageMode = 'memory'; return mem.sessions; }
}
export async function getSettings(): Promise<Settings> {
  try { const v = await tx<Settings | undefined>('kv', 'readonly', (s) => s.get('settings')); return { ...DEFAULT_SETTINGS, ...(v ?? {}), minutes: { ...DEFAULT_SETTINGS.minutes, ...(v?.minutes ?? {}) } }; } catch { return { ...DEFAULT_SETTINGS }; }
}
export async function saveSettings(s: Settings): Promise<void> {
  try { await tx('kv', 'readwrite', (st) => st.put(s, 'settings')); } catch { mem.kv.settings = s; }
}
export async function clearAll(): Promise<void> {
  try { await tx('attempts', 'readwrite', (s) => s.clear()); await tx('sessions', 'readwrite', (s) => s.clear()); } catch { mem.attempts = []; mem.sessions = []; }
}
