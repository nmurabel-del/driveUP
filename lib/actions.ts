"use server";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { claimGuest, closeSession, currentUser, openSession, rememberGuest } from "./auth";
import { BODIES, COLORS, FEATURES, FUELS, GEARBOXES, LIMITS, MAX_PHOTOS } from "./constants";
import { db, UPLOAD_DIR } from "./db";
import { isDate, addDays, dateFr, num, rentalDays, today } from "./format";
import { checkPassword, hashPassword } from "./password";
import { busyRanges, getCar, hasReview, requestByToken, requestForOwner } from "./queries";
import { newRef, newToken, searchText } from "./seed";
import type { Car, ReqRow, Result, User } from "./types";

class Bad extends Error {}
const bad: (m: string) => never = (m) => { throw new Bad(m); };
const now = () => new Date().toISOString();
const str = (f: FormData, k: string, max = 200) => { const v = f.get(k); return typeof v === "string" ? v.trim().slice(0, max) : ""; };
const need = (f: FormData, k: string, msg: string, max?: number) => str(f, k, max) || bad(msg);
function int(f: FormData, k: string, min: number, max: number, msg: string) {
  const n = Number(str(f, k).replace(/\s/g, ""));
  return str(f, k) && Number.isInteger(n) && n >= min && n <= max ? n : bad(msg);
}
const pick = <T extends string>(v: string, ok: readonly T[], msg: string): T => (ok.includes(v as T) ? (v as T) : bad(msg));
const safeNext = (v: string) => (/^\/(?![/\\])/.test(v) ? v : "/espace");

/** Exécute une action : une erreur de saisie devient un message, le reste remonte. */
async function run(fn: () => Promise<string | void>): Promise<Result> {
  let to: string | void;
  try { to = await fn(); } catch (e) { if (e instanceof Bad) return { error: e.message }; throw e; }
  revalidatePath("/", "layout");
  if (to) redirect(to);
  return { ok: "1" };
}

function contact(f: FormData) {
  const name = need(f, "name", "Indiquez votre nom.", 80);
  const email = str(f, "email", 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad("Cette adresse e-mail semble incomplète.");
  const phone = str(f, "phone", 30);
  const digits = phone.replace(/\D/g, "").length;
  if (digits < 9 || digits > 15) bad("Ce numéro de téléphone semble incomplet.");
  return { name, email, phone };
}

/* ---------- Comptes ---------- */

function createUser(f: FormData): number {
  const { name, email, phone } = contact(f);
  const kind = pick(str(f, "kind") || "particulier", ["particulier", "pro"], "Choisissez un type de compte.");
  const company = kind === "pro" ? need(f, "company", "Indiquez le nom de votre société.", 80) : null;
  const city = str(f, "account_city", 60) || need(f, "city", "Indiquez votre ville.", 60);
  const pw = f.get("password");
  if (typeof pw !== "string" || pw.length < 8 || pw.length > 200) return bad("Choisissez un mot de passe d'au moins 8 caractères.");
  if (db().prepare("SELECT 1 FROM users WHERE email = ?").get(email)) bad("Un compte existe déjà avec cet e-mail. Connectez-vous pour continuer.");
  return Number(db().prepare("INSERT INTO users (kind,name,company,email,phone,city,password,created_at) VALUES (?,?,?,?,?,?,?,?)")
    .run(kind, name, company, email, phone, city, hashPassword(pw), now()).lastInsertRowid);
}

export async function signUp(f: FormData) {
  return run(async () => {
    const id = createUser(f);
    await openSession(id);
    await claimGuest(id);
    return safeNext(str(f, "next"));
  });
}

const attempts = new Map<string, { n: number; until: number }>();
export async function signIn(f: FormData) {
  return run(async () => {
    const email = str(f, "email", 160).toLowerCase();
    const a = attempts.get(email);
    if (a && a.until > Date.now() && a.n >= 8) bad("Trop d'essais. Réessayez dans 10 minutes.");
    const u = db().prepare("SELECT id, password FROM users WHERE email = ?").get(email) as { id: number; password: string } | undefined;
    if (!u || !checkPassword(String(f.get("password") ?? "").slice(0, 200), u.password)) {
      if (attempts.size > 5000) attempts.clear();
      attempts.set(email, { n: (a && a.until > Date.now() ? a.n : 0) + 1, until: Date.now() + 6e5 });
      return bad("E-mail ou mot de passe incorrect.");
    }
    attempts.delete(email);
    await openSession(u.id);
    await claimGuest(u.id);
    return safeNext(str(f, "next"));
  });
}
export async function signOut() {
  await closeSession();
  revalidatePath("/", "layout");
  redirect("/");
}
export async function updateProfile(f: FormData) {
  return run(async () => {
    const u = (await currentUser()) ?? bad("Connectez-vous pour continuer.");
    const name = need(f, "name", "Indiquez votre nom.", 80);
    const phone = str(f, "phone", 30);
    if (phone.replace(/\D/g, "").length < 9) bad("Ce numéro de téléphone semble incomplet.");
    const company = u.kind === "pro" ? need(f, "company", "Indiquez le nom de votre société.", 80) : null;
    db().prepare("UPDATE users SET name=?, phone=?, company=?, city=?, about=? WHERE id=?")
      .run(name, phone, company, need(f, "city", "Indiquez votre ville.", 60), str(f, "about", 600) || null, u.id);
  });
}

/* ---------- Annonces ---------- */

function readCar(f: FormData) {
  const rent = f.get("rent") === "on", sale = f.get("sale") === "on";
  if (!rent && !sale) bad("Choisissez au moins une option : louer ou vendre.");
  return {
    brand: need(f, "brand", "Indiquez la marque.", 40), model: need(f, "model", "Indiquez le modèle.", 40), version: str(f, "version", 60) || null,
    year: int(f, "year", 1950, new Date().getFullYear() + 1, "Vérifiez l'année du véhicule."),
    km: int(f, "km", 0, 1_500_000, "Vérifiez le kilométrage."),
    fuel: pick(str(f, "fuel"), FUELS, "Choisissez l'énergie."), gearbox: pick(str(f, "gearbox"), GEARBOXES, "Choisissez la boîte de vitesses."),
    body: pick(str(f, "body"), Object.keys(BODIES), "Choisissez le type de véhicule."), color: pick(str(f, "color"), COLORS, "Choisissez la couleur."),
    seats: int(f, "seats", 1, 30, "Indiquez le nombre de places (1 à 30)."), doors: int(f, "doors", 2, 5, "Indiquez le nombre de portes (2 à 5)."),
    power: str(f, "power") ? int(f, "power", 1, 2000, "Vérifiez la puissance.") : null,
    city: need(f, "city", "Indiquez la ville où se trouve le véhicule.", 60),
    description: need(f, "description", "Ajoutez une courte description.", 3000),
    features: JSON.stringify(f.getAll("features").filter((x) => (FEATURES as readonly string[]).includes(String(x)))),
    rent_price: rent ? int(f, "rent_price", ...LIMITS.rent, `Indiquez un prix de location d'au moins ${num(LIMITS.rent[0])} FCFA par jour.`) : null,
    deposit: rent ? (str(f, "deposit") ? int(f, "deposit", ...LIMITS.deposit, "Vérifiez la caution.") : 0) : null,
    sale_price: sale ? int(f, "sale_price", ...LIMITS.sale, `Indiquez un prix de vente d'au moins ${num(LIMITS.sale[0])} FCFA.`) : null,
  };
}

async function storePhoto(file: File) {
  if (file.size > 12e6) bad("Une photo dépasse 12 Mo. Choisissez une version plus légère.");
  const name = `${randomUUID()}.webp`;
  try {
    // Réencodage : valide le contenu, corrige l'orientation et retire les métadonnées (dont la position GPS).
    const buf = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 6e7 }).rotate()
      .resize(1600, 1200, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  } catch { bad(`« ${file.name.slice(0, 60)} » n'est pas une photo lisible. Utilisez un fichier JPG, PNG ou WebP.`); }
  return `/photos/${name}`;
}
async function dropFiles(urls: string[]) {
  for (const u of urls) if (/^\/photos\/[\w-]+\.webp$/.test(u)) await fs.rm(path.join(UPLOAD_DIR, path.basename(u)), { force: true });
}

export async function saveCar(f: FormData) {
  return run(async () => {
    let user = await currentUser();
    const id = Number(str(f, "id")) || null;
    const old = id ? getCar(id) : null;
    if (id && (!user || !old || old.owner_id !== user.id)) bad("Cette annonce n'est pas la vôtre.");
    const c = readCar(f);

    // « photos » est la liste ordonnée : une adresse déjà en ligne, ou « new » pour le prochain fichier envoyé.
    const files = f.getAll("files").filter((x): x is File => x instanceof File && x.size > 0);
    const order = f.getAll("photos").map(String).filter((p) => p === "new" || old?.photos.includes(p));
    if (order.length > MAX_PHOTOS) bad(`${MAX_PHOTOS} photos maximum.`);
    const urls: string[] = [], added: string[] = [];
    let ownerId = user?.id;
    try {
      for (const p of order) {
        if (p !== "new") { urls.push(p); continue; }
        const file = files.shift();
        if (file) { const u = await storePhoto(file); urls.push(u); added.push(u); }
      }
      // Pas encore de compte : on le crée avec l'annonce, seulement une fois tout le reste validé.
      ownerId ??= createUser(f);
    } catch (e) { await dropFiles(added); throw e; }

    const row = { ...c, search: searchText(c.brand, c.model, c.version, c.city) };
    const cols = Object.keys(row);
    const carId = db().transaction(() => {
      let carId = id;
      if (carId) db().prepare(`UPDATE cars SET ${cols.map((k) => `${k}=@${k}`)} WHERE id=@id`).run({ ...row, id: carId });
      else carId = Number(db().prepare(`INSERT INTO cars (owner_id,created_at,${cols}) VALUES (@owner,@at,${cols.map((k) => "@" + k)})`)
        .run({ ...row, owner: ownerId, at: now() }).lastInsertRowid);
      db().prepare("DELETE FROM photos WHERE car_id = ?").run(carId);
      const ins = db().prepare("INSERT INTO photos (car_id,url,position) VALUES (?,?,?)");
      urls.forEach((u, i) => ins.run(carId, u, i));
      return carId;
    })();
    if (old) await dropFiles(old.photos.filter((p) => !urls.includes(p)));
    if (!user) { await openSession(ownerId); await claimGuest(ownerId); }
    return `/vehicules/${carId}?publiee=${id ? "modif" : "1"}`;
  });
}

async function myCar(f: FormData): Promise<[User, Car]> {
  const u = (await currentUser()) ?? bad("Connectez-vous pour continuer.");
  const c = getCar(Number(str(f, "id")));
  if (!c || c.owner_id !== u.id) return bad("Cette annonce n'est pas la vôtre.");
  return [u, c];
}
const FREE_FIRST = "Une location est en cours ou à venir. Marquez la voiture rendue, ou annulez la réservation, avant de continuer.";

/** En ligne, en pause ou vendue. Une vente clôt les demandes encore en attente. */
export async function setCarStatus(f: FormData) {
  return run(async () => {
    const [, c] = await myCar(f);
    const to = pick(str(f, "status"), ["active", "paused", "sold"], "Statut inconnu.");
    db().transaction(() => {
      if (to === "sold") {
        if (c.sale_price == null) bad("Cette voiture n'est pas proposée à la vente.");
        if (busyRanges(c.id).length) bad(FREE_FIRST);
        db().prepare("UPDATE requests SET status = 'refused' WHERE car_id = ? AND status = 'pending'").run(c.id);
      }
      db().prepare("UPDATE cars SET status = ? WHERE id = ?").run(to, c.id);
    }).immediate();
  });
}
/** Location conclue hors du site : les dates sont bloquées jusqu'au retour. */
export async function markRented(f: FormData) {
  return run(async () => {
    const [, c] = await myCar(f);
    const until = str(f, "until"), T = today();
    if (c.rent_price == null) bad("Cette voiture n'est pas proposée à la location.");
    if (c.status === "sold") bad("Cette voiture est vendue.");
    if (!isDate(until) || until < T || until > addDays(T, 365)) return bad("Choisissez la date de retour prévue, dans l'année à venir.");
    const next = busyRanges(c.id).find((b) => b.start <= until);
    if (next) bad(`Une location est déjà prévue à partir du ${dateFr(next.start)}.`);
    db().prepare("UPDATE cars SET rented_until = ? WHERE id = ?").run(until, c.id);
  });
}
/** La voiture est de retour, à la date prévue ou plus tôt : elle redevient disponible tout de suite. */
export async function returnCar(f: FormData) {
  return run(async () => {
    const [, c] = await myCar(f);
    const T = today();
    db().transaction(() => {
      db().prepare("UPDATE cars SET rented_until = NULL WHERE id = ?").run(c.id);
      db().prepare(`UPDATE requests SET returned_on = ? WHERE car_id = ? AND type = 'rent' AND status = 'accepted' AND returned_on IS NULL
        AND start_date <= ? AND end_date >= ?`).run(T, c.id, T, T);
    })();
  });
}
export async function deleteCar(f: FormData) {
  return run(async () => {
    const [, c] = await myCar(f);
    if (busyRanges(c.id).length) bad(FREE_FIRST);
    db().prepare("DELETE FROM cars WHERE id = ?").run(c.id);
    await dropFiles(c.photos);
  });
}

/* ---------- Demandes ---------- */

const overlap = (carId: number, s: string, e: string) => busyRanges(carId).some((b) => b.start <= e && b.end >= s);

export async function createRequest(f: FormData) {
  return run(async () => {
    const user = await currentUser();
    const car = getCar(Number(str(f, "car_id")));
    if (!car || car.status !== "active") return bad("Cette annonce n'est plus disponible.");
    if (user?.id === car.owner_id) bad("C'est votre propre annonce.");
    const type = pick(str(f, "type"), ["rent", "buy"], "Demande inconnue.");
    const { name, email, phone } = contact(f);
    let start: string | null = null, end: string | null = null, visit: string | null = null, total: number;
    if (type === "rent") {
      if (!car.rent_price) return bad("Ce véhicule n'est pas proposé à la location.");
      start = str(f, "start"); end = str(f, "end");
      if (!isDate(start) || !isDate(end)) return bad("Choisissez vos dates de départ et de retour.");
      if (start < today() || end < start) bad("Vérifiez vos dates : le retour doit suivre le départ.");
      if (end > addDays(today(), 365) || rentalDays(start, end) > 90) bad("Une location dure 90 jours au plus et se réserve jusqu'à un an à l'avance.");
      if (overlap(car.id, start, end)) bad("Le véhicule vient d'être réservé à ces dates. Choisissez-en d'autres.");
      total = car.rent_price * rentalDays(start, end);
    } else {
      if (!car.sale_price) return bad("Ce véhicule n'est pas à vendre.");
      visit = str(f, "visit") || null;
      if (visit && (!isDate(visit) || visit < today())) bad("Choisissez une date de visite à venir.");
      total = str(f, "offer") ? int(f, "offer", ...LIMITS.sale, `Indiquez une offre d'au moins ${num(LIMITS.sale[0])} FCFA.`) : car.sale_price;
    }
    const token = newToken(), at = now();
    db().transaction(() => {
      const free = db().prepare("SELECT 1 FROM requests WHERE ref = ?");
      let ref = newRef();
      while (free.get(ref)) ref = newRef();
      const id = db().prepare(`INSERT INTO requests (token,ref,car_id,type,user_id,name,email,phone,start_date,end_date,visit_date,total,created_at,client_seen)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(token, ref, car.id, type, user?.id ?? null, name, email, phone, start, end, visit, total, at, at).lastInsertRowid;
      const text = str(f, "message", 1500);
      if (text) db().prepare("INSERT INTO messages (request_id,sender,body,created_at) VALUES (?,'client',?,?)").run(id, text, at);
    })();
    if (!user) await rememberGuest(token);
    return `/demandes/${token}?envoyee=1`;
  });
}

/** Le client s'identifie par le jeton secret de son lien, le propriétaire par sa session. */
async function party(f: FormData): Promise<{ req: ReqRow; side: "client" | "owner" }> {
  const token = str(f, "token");
  if (token) { const req = requestByToken(token); if (req) return { req, side: "client" }; }
  const u = await currentUser();
  const req = u ? requestForOwner(Number(str(f, "request_id")), u.id) : null;
  return req ? { req, side: "owner" } : bad("Demande introuvable.");
}

export async function sendMessage(f: FormData) {
  return run(async () => {
    const { req, side } = await party(f);
    const body = need(f, "body", "Écrivez votre message.", 1500);
    const t = now();
    db().prepare("INSERT INTO messages (request_id,sender,body,created_at) VALUES (?,?,?,?)").run(req.id, side, body, t);
    db().prepare(`UPDATE requests SET ${side}_seen = ? WHERE id = ?`).run(t, req.id);
  });
}

export async function answerRequest(f: FormData) {
  return run(async () => {
    const { req, side } = await party(f);
    const to = pick(str(f, "to"), ["accepted", "refused", "cancelled"], "Action inconnue.");
    if ((to === "cancelled") === (side === "owner") && !(side === "owner" && to === "cancelled" && req.status === "accepted")) bad("Action non autorisée.");
    db().transaction(() => {
      const { status } = db().prepare("SELECT status FROM requests WHERE id = ?").get(req.id) as { status: string };
      if (!(status === "pending" || (status === "accepted" && to === "cancelled"))) bad("Cette demande a déjà été traitée.");
      if (to === "cancelled" && req.type === "rent" && status === "accepted" && req.start_date! <= today()) bad("La location a déjà commencé : contactez l'autre partie par message.");
      if (to === "accepted" && getCar(req.car_id)?.status === "sold") bad("Cette voiture est vendue.");
      if (to === "accepted" && req.type === "rent") {
        if (req.end_date! < today()) bad("Ces dates sont passées.");
        if (overlap(req.car_id, req.start_date!, req.end_date!)) bad("Vous avez déjà accepté une location à ces dates.");
      }
      db().prepare("UPDATE requests SET status = ? WHERE id = ?").run(to, req.id);
      // Les dates sont prises : inutile de laisser attendre les autres.
      if (to === "accepted" && req.type === "rent")
        db().prepare("UPDATE requests SET status = 'refused' WHERE car_id = ? AND type = 'rent' AND status = 'pending' AND start_date <= ? AND end_date >= ?")
          .run(req.car_id, req.end_date, req.start_date);
    }).immediate();
  });
}

export async function leaveReview(f: FormData) {
  return run(async () => {
    const { req, side } = await party(f);
    if (side !== "client" || req.status !== "accepted" || (req.returned_on ?? req.end_date ?? req.visit_date ?? req.created_at.slice(0, 10)) > today() || hasReview(req.id))
      bad("Vous pourrez laisser un avis une fois la location terminée.");
    const [first, ...rest] = req.name.split(/\s+/);
    db().prepare("INSERT INTO reviews (request_id,car_id,author,rating,comment,created_at) VALUES (?,?,?,?,?,?)")
      .run(req.id, req.car_id, rest.length ? `${first} ${rest.at(-1)![0].toUpperCase()}.` : first,
        int(f, "rating", 1, 5, "Choisissez une note."), need(f, "comment", "Ajoutez un commentaire.", 800), now());
  });
}
