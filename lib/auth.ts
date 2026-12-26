import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { db } from "./db";
import type { User } from "./types";

const COOKIE = "driveup_session";
const GUEST = "driveup_demandes";
const DAYS = 30;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
/** Cookie « Secure » dès que le site est servi en HTTPS (et pas sur http://localhost). */
async function base() {
  const https = (await headers()).get("x-forwarded-proto")?.split(",")[0] === "https";
  return { httpOnly: true, sameSite: "lax", path: "/", secure: https } as const;
}

export const currentUser = cache(async (): Promise<User | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  return (db().prepare(
    `SELECT u.id, u.kind, u.name, u.company, u.email, u.phone, u.city, u.about, u.created_at
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires_at > ?`,
  ).get(sha(t), new Date().toISOString()) as User) ?? null;
});

export async function openSession(userId: number) {
  const t = randomBytes(32).toString("base64url");
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());
  db().prepare("INSERT INTO sessions VALUES (?,?,?)").run(sha(t), userId, new Date(Date.now() + DAYS * 864e5).toISOString());
  (await cookies()).set(COOKIE, t, { ...(await base()), maxAge: DAYS * 86400 });
}
export async function closeSession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) db().prepare("DELETE FROM sessions WHERE hash = ?").run(sha(t));
  c.delete(COOKIE);
}

/** Demandes faites sans compte : leurs jetons restent dans un cookie du navigateur. */
export async function guestTokens() {
  const v = (await cookies()).get(GUEST)?.value ?? "";
  return v.split(".").filter((t) => /^[\w-]{20,40}$/.test(t)).slice(0, 20);
}
export async function rememberGuest(token: string) {
  const all = [token, ...(await guestTokens()).filter((t) => t !== token)].slice(0, 20);
  (await cookies()).set(GUEST, all.join("."), { ...(await base()), maxAge: 180 * 86400 });
}
/** Rattache au compte les demandes faites sans compte depuis ce navigateur. */
export async function claimGuest(userId: number) {
  const q = db().prepare("UPDATE requests SET user_id = ? WHERE token = ? AND user_id IS NULL");
  for (const t of await guestTokens()) q.run(userId, t);
  (await cookies()).delete(GUEST);
}
