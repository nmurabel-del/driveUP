import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
// @ts-ignore
import initSqlJs from "sql.js/dist/sql-asm-memory-growth.js";
import { BottomNav, Footer, Header } from "../components/chrome";
import { FavoritesProvider } from "../components/favorites";
import { currentUser } from "../lib/auth";
import { carsByIds, ownerTodo } from "../lib/queries";
import * as About from "../app/a-propos/page";
import * as SignIn from "../app/connexion/page";
import * as Request from "../app/demandes/[token]/page";
import * as Requests from "../app/demandes/page";
import * as Post from "../app/deposer/page";
import * as OwnerRequest from "../app/espace/demandes/[id]/page";
import * as Space from "../app/espace/page";
import * as Profile from "../app/espace/profil/page";
import * as Favorites from "../app/favoris/page";
import * as SignUp from "../app/inscription/page";
import Missing from "../app/not-found";
import * as Home from "../app/page";
import * as Edit from "../app/vehicules/[id]/modifier/page";
import * as Car from "../app/vehicules/[id]/page";
import * as Search from "../app/vehicules/page";
import * as Seller from "../app/vendeurs/[id]/page";
import { clearCookies } from "./shims/next";
import { navigate, NotFound, Redirect, store } from "./shims/router";
import { setup } from "./shims/sqlite";
import { load, save, wipe } from "./storage";

const ROUTES: [RegExp, any][] = [
  [/^\/$/, Home], [/^\/vehicules$/, Search], [/^\/vehicules\/(?<id>\d+)$/, Car], [/^\/vehicules\/(?<id>\d+)\/modifier$/, Edit], [/^\/vendeurs\/(?<id>\d+)$/, Seller],
  [/^\/deposer$/, Post], [/^\/favoris$/, Favorites], [/^\/demandes$/, Requests], [/^\/demandes\/(?<token>[\w-]+)$/, Request], [/^\/connexion$/, SignIn],
  [/^\/inscription$/, SignUp], [/^\/espace$/, Space], [/^\/espace\/profil$/, Profile], [/^\/espace\/demandes\/(?<id>\d+)$/, OwnerRequest], [/^\/a-propos$/, About],
];
type View = { path: string; page: ReactNode; name: string | null; todo: number; logged: boolean };

async function render(to: string): Promise<View> {
  const [path, query = ""] = to.split("?");
  const user = await currentUser();
  const base = { path, name: user ? user.company ?? user.name.split(" ")[0] : null, todo: user ? ownerTodo(user.id) : 0, logged: !!user };
  for (const [re, mod] of ROUTES) {
    const m = path.match(re);
    if (!m) continue;
    const props = { params: Promise.resolve({ ...m.groups }), searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(query))) };
    try { return { ...base, page: await mod.default(props) }; } catch (e) { if (!(e instanceof NotFound)) throw e; }
  }
  return { ...base, page: <Missing /> };
}

function App() {
  const to = useSyncExternalStore(store.subscribe, () => store.to), version = useSyncExternalStore(store.subscribe, () => store.version);
  const [view, setView] = useState<View | null>(null);
  useEffect(() => {
    let live = true;
    render(to).then((v) => { if (live) setView(v); save(); }, (e) => { if (!live) return; if (e instanceof Redirect) navigate(e.to, "replace"); else { console.error(e); setView({ path: to, page: <Missing />, name: null, todo: 0, logged: false }); } });
    return () => { live = false; };
  }, [to, version]);
  if (!view) return null;
  return (
    <FavoritesProvider>
      <Bar />
      <Header name={view.name} todo={view.todo} />
      <main id="contenu" className="flex-1" key={view.path}>{view.page}</main>
      <Footer />
      <BottomNav logged={view.logged} todo={view.todo} />
    </FavoritesProvider>
  );
}

function Bar() {
  const [open, setOpen] = useState(false);
  const reset = async () => { await wipe(); clearCookies(); try { localStorage.removeItem("driveup:favoris"); } catch { /* rien */ } location.reload(); };
  return (
    <div className="relative z-40 bg-ink text-[14px] text-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 py-2">
        <p>Démo, rien n’est envoyé</p>
        <button type="button" aria-expanded={open} className="min-h-8 underline underline-offset-4" onClick={() => setOpen(!open)}>{open ? "Fermer" : "Comment tester"}</button>
      </div>
      {open && (
        <div className="wrap flex flex-col gap-4 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[62ch] space-y-1 text-white/85">
            <p>Vos essais restent dans ce navigateur.</p>
            <p>Pour voir le côté propriétaire, connectez-vous avec demo@driveup.fr et le mot de passe driveup2026.</p>
            <p>Réservez par exemple le Toyota Land Cruiser sans compte, puis acceptez la demande depuis « Compte ». Vous pourrez aussi y marquer une voiture louée, rendue ou vendue. N’utilisez pas un vrai mot de passe.</p>
          </div>
          <button type="button" className="btn btn-sm shrink-0 bg-white text-ink hover:bg-surface" onClick={reset}>Remettre la démo à zéro</button>
        </div>
      )}
    </div>
  );
}

// Seul appel réseau du site : la liste des favoris.
const net = window.fetch.bind(window);
window.fetch = async (u, o) => {
  const s = String(u);
  return s.startsWith("/api/favoris") ? Response.json(carsByIds(s.split("ids=")[1].split(",").map(Number))) : net(u, o);
};

async function start(data: any) {
  const root = document.getElementById("app")!;
  try {
    const [engine, bytes] = await Promise.all([initSqlJs(), load()]);
    setup(engine, bytes);
    store.start(data?.to);
    createRoot(root).render(<App />);
  } catch (e) { console.error(e); root.innerHTML = '<p style="padding:40px">La démo n’a pas pu démarrer dans ce navigateur. Essayez avec une version récente de Chrome, Safari ou Firefox.</p>'; }
}
const hot = (window as any).claude?.hot;
hot?.snapshot?.(() => ({ to: store.to }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
