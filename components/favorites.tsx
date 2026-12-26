"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Heart } from "lucide-react";
import type { Car } from "@/lib/types";
import { CarCard } from "./car-card";
import { Empty } from "./ui";

const KEY = "driveup:favoris";
const Ctx = createContext<{ ids: number[] | null; toggle: (id: number) => void }>({ ids: null, toggle: () => {} });
export const useFavorites = () => useContext(Ctx);

/** Favoris gardés dans le navigateur : aucun compte nécessaire. */
export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<number[] | null>(null);
  useEffect(() => {
    const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); setIds(Array.isArray(v) ? v.filter(Number.isInteger) : []); } catch { setIds([]); } };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  const toggle = useCallback((id: number) => setIds((cur) => {
    const next = cur?.includes(id) ? cur.filter((x) => x !== id) : [id, ...(cur ?? [])].slice(0, 100);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* navigation privée */ }
    return next;
  }), []);
  return <Ctx value={{ ids, toggle }}>{children}</Ctx>;
}

export function FavButton({ id, label, className = "" }: { id: number; label: string; className?: string }) {
  const { ids, toggle } = useFavorites();
  const on = !!ids?.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={`Garder ${label} en favori`} onClick={() => toggle(id)}
      className={`grid size-11 place-items-center rounded-full bg-white text-ink shadow-[0_1px_4px_rgb(18_32_54/.25)] hover:text-stop ${className}`}>
      <Heart size={21} className={on ? "fill-stop text-stop" : ""} aria-hidden />
    </button>
  );
}

export function FavoritesList() {
  const { ids } = useFavorites();
  const [cars, setCars] = useState<Car[] | null>(null);
  const [failed, setFailed] = useState(false);
  const ready = ids !== null;
  useEffect(() => {
    if (!ready) return;
    if (!ids!.length) { setCars([]); return; }
    fetch(`/api/favoris?ids=${ids!.join(",")}`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setCars).catch(() => setFailed(true));
    // Chargement unique : retirer un favori filtre simplement la liste affichée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  if (failed) return <Empty title="Vos favoris n’ont pas pu être chargés" text="Vérifiez votre connexion, puis rechargez la page." />;
  if (!cars) return <p className="hint py-16">Chargement de vos favoris…</p>;
  const shown = cars.filter((c) => ids!.includes(c.id)).sort((a, b) => ids!.indexOf(a.id) - ids!.indexOf(b.id));
  if (!shown.length)
    return <Empty title="Pas encore de favori" text="Touchez le cœur d’une annonce pour la retrouver ici. Tout reste sur cet appareil, sans compte." href="/vehicules" cta="Voir les voitures" />;
  return <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{shown.map((c) => <CarCard key={c.id} car={c} />)}</div>;
}
