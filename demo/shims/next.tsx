import { navigate, slug, store } from "./router";
export { redirect, notFound, useRouter, usePathname } from "./router";

export default function Link({ href, onClick, ...p }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={slug(href)} {...p} onClick={(e) => { onClick?.(e); if (!e.defaultPrevented) { e.preventDefault(); navigate(href); } }} />;
}
export const revalidatePath = () => store.refresh();

const KEY = "driveup-demo:cookies";
let jar: Record<string, string> = {};
try { jar = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { /* stockage indisponible */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(jar)); } catch { /* idem */ } };
export const cookies = async () => ({
  get: (k: string) => (jar[k] ? { value: jar[k] } : undefined),
  set: (k: string, v: string) => { jar[k] = v; keep(); },
  delete: (k: string) => { delete jar[k]; keep(); },
});
export const headers = async () => new Headers();
export const clearCookies = () => { jar = {}; keep(); };
