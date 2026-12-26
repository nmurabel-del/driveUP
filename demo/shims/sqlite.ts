// Même interface que better-sqlite3, mais sur SQLite compilé en JavaScript (sql.js).
type Raw = any;
let SQL: Raw, saved: Uint8Array | null = null, current: Raw = null;
export const setup = (engine: Raw, bytes: Uint8Array | null) => { SQL = engine; saved = bytes; };
export const dump = (): Uint8Array | null => { if (!current) return null; const b = current.export(); current.run("PRAGMA foreign_keys = ON"); return b; };

const bind = (a: any[]) => (a.length === 1 && a[0] && typeof a[0] === "object" ? Object.fromEntries(Object.entries(a[0]).map(([k, v]) => ["@" + k, v])) : a);
class Statement {
  constructor(private d: Raw, private sql: string) {}
  private rows(a: any[], one: boolean) {
    const s = this.d.prepare(this.sql);
    try { s.bind(bind(a)); const out: any[] = []; while (s.step()) { out.push(s.getAsObject()); if (one) break; } return out; } finally { s.free(); }
  }
  get(...a: any[]) { return this.rows(a, true)[0]; }
  all(...a: any[]) { return this.rows(a, false); }
  run(...a: any[]) {
    this.rows(a, false);
    return { lastInsertRowid: this.d.exec("SELECT last_insert_rowid()")[0].values[0][0], changes: this.d.getRowsModified() };
  }
}
export default class Database {
  private d: Raw;
  constructor() { this.d = current = saved ? new SQL.Database(saved) : new SQL.Database(); }
  pragma(p: string) { if (p.startsWith("foreign_keys")) this.d.run("PRAGMA " + p); }
  exec(sql: string) { this.d.exec(sql); }
  prepare(sql: string) { return new Statement(this.d, sql); }
  transaction(fn: (...a: any[]) => any) {
    const run = (...a: any[]) => {
      this.d.run("BEGIN");
      try { const r = fn(...a); this.d.run("COMMIT"); return r; } catch (e) { this.d.run("ROLLBACK"); throw e; }
    };
    return Object.assign(run, { immediate: run });
  }
}
