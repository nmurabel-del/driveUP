import { dump } from "./shims/sqlite";
/** La base de chaque visiteur est gardée dans son navigateur (IndexedDB). */
const NAME = "driveup-demo", KEY = "db-2";
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const run = async (mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest) => {
  const d = await open();
  try { return await new Promise<any>((ok, no) => { const r = f(d.transaction("files", mode).objectStore("files")); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } finally { d.close(); }
};
export const load = async (): Promise<Uint8Array | null> => { try { return (await run("readonly", (s) => s.get(KEY))) ?? null; } catch { return null; } };
export const save = async () => { try { const b = dump(); if (b) await run("readwrite", (s) => s.put(b, KEY)); } catch { /* la démo continue en mémoire */ } };
export const wipe = async () => { try { await run("readwrite", (s) => s.delete(KEY)); } catch { /* rien à effacer */ } };
