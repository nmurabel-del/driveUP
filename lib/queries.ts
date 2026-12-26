import "server-only";
import { db } from "./db";
import { BODIES, FUELS, GEARBOXES, type Mode } from "./constants";
import { fold, isDate, today } from "./format";
import type { Car, Message, Req, ReqRow, Review, User } from "./types";

/** Une location acceptée occupe la voiture jusqu'au retour, prévu ou anticipé. */
const BUSY = "r.car_id = c.id AND r.type = 'rent' AND r.status = 'accepted' AND r.returned_on IS NULL";
const TODAY = "date('now','+1 hour')"; // heure du Congo
const CAR = `SELECT c.*, COALESCE(u.company, u.name) AS owner_name, u.kind AS owner_kind,
  (SELECT AVG(rating) FROM reviews r WHERE r.car_id = c.id) AS rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.car_id = c.id) AS reviews,
  (SELECT json_group_array(url) FROM (SELECT url FROM photos p WHERE p.car_id = c.id ORDER BY position)) AS photos
  , NULLIF(MAX(IIF(c.rented_until >= ${TODAY}, c.rented_until, ''),
    COALESCE((SELECT MAX(r.end_date) FROM requests r WHERE ${BUSY} AND ${TODAY} BETWEEN r.start_date AND r.end_date), '')), '') AS until
  FROM cars c JOIN users u ON u.id = c.owner_id`;
type Raw = Omit<Car, "photos" | "features"> & { photos: string; features: string; search?: string };
const toCar = ({ search: _, ...r }: Raw): Car => ({ ...r, photos: JSON.parse(r.photos), features: JSON.parse(r.features) });

export type Search = Record<string, string | string[] | undefined>;
export const PER_PAGE = 18;

export function parseSearch(sp: Search) {
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v)?.trim() || undefined; };
  const many = (k: string, ok: readonly string[]) => (one(k)?.split(",") ?? []).filter((v) => ok.includes(v));
  const int = (k: string) => { const n = Number(one(k)); return one(k) && Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined; };
  const mode: Mode = one("mode") === "acheter" ? "acheter" : "louer";
  let du = one("du"), au = one("au");
  if (mode !== "louer" || !isDate(du) || !isDate(au) || du! < today() || au! < du!) du = au = undefined;
  return {
    mode, du, au, q: one("q"), ville: one("ville"),
    type: many("type", Object.keys(BODIES)), energie: many("energie", FUELS), boite: many("boite", GEARBOXES),
    vendeur: many("vendeur", ["particulier", "pro"]),
    prix: int("prix"), km: int("km"), annee: int("annee"), places: int("places"),
    tri: ["prix", "prix-desc", "km", "note"].includes(one("tri") ?? "") ? one("tri")! : "recent",
    page: Math.max(1, int("page") ?? 1),
  };
}
export type Filters = ReturnType<typeof parseSearch>;

export function searchCars(f: Filters) {
  const price = f.mode === "louer" ? "c.rent_price" : "c.sale_price";
  const w = ["c.status = 'active'", `${price} IS NOT NULL`];
  const a: (string | number)[] = [];
  const like = (col: string, v: string) => { w.push(`${col} LIKE ? ESCAPE '\\'`); a.push(`%${v.replace(/[\\%_]/g, "\\$&")}%`); };
  // « search » contient marque, modèle, version et ville, sans accents.
  if (f.ville) like("c.search", "@" + fold(f.ville));
  for (const word of fold(f.q ?? "").split(/\s+/).filter(Boolean).slice(0, 6)) like("c.search", word);
  const inList = (col: string, v: string[]) => { if (v.length) { w.push(`${col} IN (${v.map(() => "?")})`); a.push(...v); } };
  inList("c.body", f.type); inList("c.fuel", f.energie); inList("c.gearbox", f.boite); inList("u.kind", f.vendeur);
  if (f.prix) { w.push(`${price} <= ?`); a.push(f.prix); }
  if (f.km) { w.push("c.km <= ?"); a.push(f.km); }
  if (f.annee) { w.push("c.year >= ?"); a.push(f.annee); }
  if (f.places) { w.push("c.seats >= ?"); a.push(f.places); }
  if (f.du && f.au) {
    w.push(`NOT EXISTS (SELECT 1 FROM requests r WHERE ${BUSY} AND r.start_date <= ? AND r.end_date >= ?)
      AND (c.rented_until IS NULL OR c.rented_until < ?)`);
    a.push(f.au, f.du, f.du);
  }
  const where = w.join(" AND ");
  const order = { prix: price, "prix-desc": `${price} DESC`, km: "c.km", note: "rating DESC NULLS LAST" }[f.tri] ?? "(until IS NOT NULL), c.created_at DESC";
  const total = (db().prepare(`SELECT COUNT(*) n FROM cars c JOIN users u ON u.id = c.owner_id WHERE ${where}`).get(...a) as { n: number }).n;
  const cars = (db().prepare(`${CAR} WHERE ${where} ORDER BY ${order}, c.id DESC LIMIT ? OFFSET ?`)
    .all(...a, PER_PAGE, (f.page - 1) * PER_PAGE) as Raw[]).map(toCar);
  return { cars, total };
}

export const latestCars = (mode: Mode, n: number) =>
  (db().prepare(`${CAR} WHERE c.status = 'active' AND ${mode === "louer" ? "c.rent_price" : "c.sale_price"} IS NOT NULL
    ORDER BY (until IS NOT NULL), c.created_at DESC, c.id DESC LIMIT ?`).all(n) as Raw[]).map(toCar);
export function getCar(id: number) {
  const r = Number.isInteger(id) ? (db().prepare(`${CAR} WHERE c.id = ?`).get(id) as Raw | undefined) : undefined;
  return r ? toCar(r) : null;
}
export const carsByIds = (ids: number[]) =>
  ids.length ? (db().prepare(`${CAR} WHERE c.id IN (${ids.map(() => "?")}) AND c.status != 'paused'`).all(...ids) as Raw[]).map(toCar) : [];
export const carsOf = (ownerId: number, onlyActive = false) =>
  (db().prepare(`${CAR} WHERE c.owner_id = ? ${onlyActive ? "AND c.status = 'active'" : ""} ORDER BY (c.status = 'sold'), c.created_at DESC, c.id DESC`)
    .all(ownerId) as Raw[]).map(toCar);
export const similarCars = (car: Car, mode: Mode) =>
  (db().prepare(`${CAR} WHERE c.status = 'active' AND c.id != ? AND ${mode === "louer" ? "c.rent_price" : "c.sale_price"} IS NOT NULL
    ORDER BY (until IS NOT NULL), (c.body = ?) + (c.city = ?) DESC, c.created_at DESC LIMIT 3`).all(car.id, car.body, car.city) as Raw[]).map(toCar);
export function bodyCounts() {
  const rows = db().prepare(`SELECT body, COUNT(rent_price) AS louer, COUNT(sale_price) AS acheter FROM cars WHERE status = 'active' GROUP BY body`)
    .all() as { body: string; louer: number; acheter: number }[];
  return Object.fromEntries(rows.map((r) => [r.body, { louer: r.louer, acheter: r.acheter }]));
}

export function busyRanges(carId: number) {
  const T = today();
  const rows = db().prepare(`SELECT r.start_date AS start, r.end_date AS end FROM requests r JOIN cars c ON c.id = r.car_id WHERE c.id = ? AND ${BUSY}
    AND r.end_date >= ? ORDER BY r.start_date`).all(carId, T) as { start: string; end: string }[];
  const { rented_until: until } = db().prepare("SELECT rented_until FROM cars WHERE id = ?").get(carId) as { rented_until: string | null };
  return until && until >= T ? [{ start: T, end: until }, ...rows] : rows;
}

export const publicUser = (id: number) =>
  (db().prepare("SELECT id, kind, name, company, city, about, created_at FROM users WHERE id = ?").get(id) as
    Omit<User, "email" | "phone"> | undefined) ?? null;
export const carReviews = (carId: number) => reviews("c.id = ?", carId);
export const ownerReviews = (ownerId: number) => reviews("c.owner_id = ?", ownerId);
const reviews = (where: string, id: number) =>
  db().prepare(`SELECT r.id, r.author, r.rating, r.comment, r.created_at, c.brand || ' ' || c.model AS car_label
    FROM reviews r JOIN cars c ON c.id = r.car_id WHERE ${where} ORDER BY r.created_at DESC`).all(id) as Review[];

const withCar = (rows: (Req & { unread: number })[]): ReqRow[] => rows.map((r) => ({ ...r, car: getCar(r.car_id)! }));
const UNREAD = (side: "client" | "owner") =>
  `(SELECT COUNT(*) FROM messages m WHERE m.request_id = r.id AND m.sender != '${side}' AND m.created_at > r.${side}_seen) AS unread`;

export const requestsForOwner = (ownerId: number) =>
  withCar(db().prepare(`SELECT r.*, ${UNREAD("owner")} FROM requests r JOIN cars c ON c.id = r.car_id WHERE c.owner_id = ?
    ORDER BY (r.status = 'pending') DESC, r.created_at DESC`).all(ownerId) as never);
export const requestsForClient = (userId: number | null, tokens: string[]) =>
  withCar(db().prepare(`SELECT r.*, ${UNREAD("client")} FROM requests r WHERE r.user_id = ?
    ${tokens.length ? `OR r.token IN (${tokens.map(() => "?")})` : ""} ORDER BY r.created_at DESC`).all(userId ?? -1, ...tokens) as never);
export const requestByToken = (t: string) => withCar([db().prepare("SELECT *, 0 AS unread FROM requests WHERE token = ?").get(t)].filter(Boolean) as never)[0] ?? null;
export const requestForOwner = (id: number, ownerId: number) =>
  withCar([db().prepare("SELECT r.*, 0 AS unread FROM requests r JOIN cars c ON c.id = r.car_id WHERE r.id = ? AND c.owner_id = ?").get(id, ownerId)].filter(Boolean) as never)[0] ?? null;
export const messagesOf = (id: number) => db().prepare("SELECT * FROM messages WHERE request_id = ? ORDER BY id").all(id) as Message[];
export const hasReview = (id: number) => !!db().prepare("SELECT 1 FROM reviews WHERE request_id = ?").get(id);
export const markSeen = (id: number, side: "client" | "owner") =>
  db().prepare(`UPDATE requests SET ${side}_seen = ? WHERE id = ?`).run(new Date().toISOString(), id);
/** Nombre de demandes qui attendent une action du propriétaire (nouvelle demande ou message non lu). */
export const ownerTodo = (ownerId: number) =>
  (db().prepare(`SELECT COUNT(*) n FROM requests r JOIN cars c ON c.id = r.car_id WHERE c.owner_id = ? AND (r.status = 'pending' OR EXISTS
    (SELECT 1 FROM messages m WHERE m.request_id = r.id AND m.sender = 'client' AND m.created_at > r.owner_seen))`).get(ownerId) as { n: number }).n;
