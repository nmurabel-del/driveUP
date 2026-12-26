import { useSyncExternalStore } from "react";

export class Redirect extends Error { digest = "NEXT_REDIRECT"; constructor(public to: string) { super("redirect"); } }
export class NotFound extends Error { digest = "NEXT_NOT_FOUND"; }
export const redirect = (to: string): never => { throw new Redirect(to); };
export const notFound = (): never => { throw new NotFound(); };

/** L'adresse ne porte qu'un nom simple (#vehicules-7) ; les jetons de suivi n'y figurent jamais. */
export const slug = (to: string) => {
  const p = to.split("?")[0].split("/").filter(Boolean);
  return "#" + (p[0] === "demandes" ? "demandes" : p.join("-") || "accueil");
};
const fromHash = () => {
  const h = location.hash.slice(1);
  const m = h.match(/^(vehicules|vendeurs)-(\d+)$/);
  if (m) return `/${m[1]}/${m[2]}`;
  return ["vehicules", "deposer", "favoris", "demandes", "espace", "connexion", "inscription", "a-propos"].includes(h) ? "/" + h : "/";
};
let to = "/", version = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const store = {
  get to() { return to; }, get version() { return version; },
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  start(first?: string) { to = first ?? fromHash(); addEventListener("popstate", (e) => { if (location.hash === "#contenu") return; to = e.state?.to ?? fromHash(); emit(); }); },
  refresh() { version++; emit(); },
};
export function navigate(next: string, how: "push" | "replace" = "push", scroll = true) {
  if (next.startsWith("#")) return;
  const [p, q] = next.split("?");
  to = p + (q ? "?" + q : "");
  try { history[how === "push" ? "pushState" : "replaceState"]({ to }, "", slug(to)); } catch { /* cadre sans historique */ }
  emit();
  if (scroll) window.scrollTo({ top: 0, behavior: "instant" });
}
const router = { push: (t: string) => navigate(t), replace: (t: string, o?: { scroll?: boolean }) => navigate(t, "replace", o?.scroll !== false), prefetch() {} };
export const useRouter = () => router;
export const usePathname = () => useSyncExternalStore(store.subscribe, () => to.split("?")[0]);
