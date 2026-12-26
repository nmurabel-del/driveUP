import type { Req } from "./types";

/** Espace insécable normale : la fine se voit à peine dans les grands montants. */
export const num = (n: number) => new Intl.NumberFormat("fr-FR").format(n).replace(/\u202f/g, "\u00a0");
/** Franc CFA d'Afrique centrale : pas de centimes. */
export const fcfa = (n: number) => `${num(n)}\u00a0FCFA`;
export const plural = (n: number, one: string, many = one + "s") => `${num(n)} ${n > 1 ? many : one}`;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export function isDate(s: unknown): s is string {
  if (typeof s !== "string" || !DATE.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !isNaN(+d) && d.toISOString().slice(0, 10) === s;
}
/** Date du jour au Congo, au format AAAA-MM-JJ. */
export const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Brazzaville" }).format(new Date());
export function addDays(d: string, n: number) {
  const x = new Date(d + "T00:00:00Z");
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
}
/** Durée de location : le jour du départ et celui du retour comptent tous les deux. */
export const rentalDays = (start: string, end: string) => Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1;

export const dateFr = (d: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("fr-FR", { ...opts, timeZone: "UTC" }).format(new Date(d.slice(0, 10) + "T00:00:00Z"));
export const dateShort = (d: string) => dateFr(d, { day: "numeric", month: "short" });
export const dateTimeFr = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Brazzaville" }).format(new Date(iso));

export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Une location acceptée est à venir, en cours, puis terminée. */
export function rentalPhase(r: Pick<Req, "type" | "status" | "start_date" | "end_date" | "returned_on">) {
  if (r.type !== "rent" || r.status !== "accepted") return null;
  const T = today();
  return r.returned_on || r.end_date! < T ? "over" : r.start_date! <= T ? "now" : "next";
}
