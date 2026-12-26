// Remplaçants des modules Node utilisés par le site.
import { Buffer } from "buffer";
import { scrypt } from "@noble/hashes/scrypt.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { utf8ToBytes } from "@noble/hashes/utils.js";

(globalThis as any).Buffer = Buffer; // lib/password.ts l’utilise sans import

export const randomBytes = (n: number) => {
  const b = crypto.getRandomValues(new Uint8Array(n));
  let s = ""; for (const x of b) s += String.fromCharCode(x);
  const url = btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return Object.assign(b, { toString: (enc?: string) => (enc === "base64url" ? url : Buffer.from(b).toString("hex")) });
};
export const randomUUID = () => randomBytes(16).toString("hex");
export const scryptSync = (pw: string, salt: string, len: number) => Buffer.from(scrypt(utf8ToBytes(pw), utf8ToBytes(salt), { N: 16384, r: 8, p: 1, dkLen: len }));
export const timingSafeEqual = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);
export const createHash = () => { let v = ""; const h = { update: (s: string) => ((v = s), h), digest: () => Buffer.from(sha256(utf8ToBytes(v))).toString("hex") }; return h; };
const nothing = () => {};
export default { mkdirSync: nothing, rm: async () => {}, writeFile: async () => {}, resolve: (p: string) => p, join: (...p: string[]) => p.join("/"), basename: (p: string) => p.split("/").pop() };
