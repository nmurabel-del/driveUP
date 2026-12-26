"use client";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { BODIES, CITIES, FUELS, GEARBOXES } from "@/lib/constants";
import { addDays, dateShort, plural } from "@/lib/format";
import type { Filters as F } from "@/lib/queries";

const PRICES = { louer: [30, 40, 50, 75, 100], acheter: [10000, 15000, 20000, 25000, 35000] };

export function Filters({ f, total, today, children }: { f: F; total: number; today: string; children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [busy, start] = useTransition();
  const [open, setOpen] = useState(false); // recherche dépliée, sur mobile
  const sheet = useRef<HTMLDialogElement>(null);

  const go = (patch: Partial<Record<keyof F, unknown>>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, page: undefined, ...patch })) {
      if (v == null || v === "" || (Array.isArray(v) && !v.length) || (k === "tri" && v === "recent")) continue;
      p.set(k, String(v));
    }
    start(() => router.replace(`${path}?${p}`, { scroll: false }));
  };
  const active = f.type.length + f.energie.length + f.boite.length + f.vendeur.length + [f.prix, f.km, f.annee, f.places].filter(Boolean).length;
  const clear = { type: [], energie: [], boite: [], vendeur: [], prix: undefined, km: undefined, annee: undefined, places: undefined };

  const group = (key: "type" | "energie" | "boite" | "vendeur", title: string, opts: [string, string][]) => (
    <fieldset>
      <legend className="label">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {opts.map(([v, l]) => (
          <label key={v} className="choice min-h-10 px-3">
            <input type="checkbox" checked={f[key].includes(v)} onChange={() => go({ [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] })} />{l}
          </label>
        ))}
      </div>
    </fieldset>
  );
  const select = (key: "prix" | "km" | "annee" | "places", title: string, any: string, opts: [number, string][]) => (
    <label className="block"><span className="label">{title}</span>
      <select className="field" value={f[key] ?? ""} onChange={(e) => go({ [key]: e.target.value })}>
        <option value="">{any}</option>
        {/* Valeur venue de la recherche d'accueil, hors de la liste */}
        {f[key] && !opts.some(([v]) => v === f[key]) && <option value={f[key]}>{f[key]!.toLocaleString("fr-FR")}</option>}
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select></label>
  );
  const eur = (n: number) => `${n.toLocaleString("fr-FR")} €`;
  const year = Number(today.slice(0, 4));
  const panel = (
    <div className="flex flex-col gap-6">
      {select("prix", f.mode === "louer" ? "Prix par jour" : "Budget", "Tous les prix", PRICES[f.mode].map((n) => [n, `Jusqu’à ${eur(n)}`]))}
      {group("type", "Type", Object.entries(BODIES))}
      {group("energie", "Énergie", FUELS.map((x) => [x, x]))}
      {group("boite", "Boîte de vitesses", GEARBOXES.map((x) => [x, x]))}
      {select("places", "Places", "Peu importe", [[4, "4 ou plus"], [5, "5 ou plus"], [7, "7 ou plus"]])}
      {select("annee", "Année", "Toutes", [2, 4, 6, 8, 12].map((n) => [year - n, `À partir de ${year - n}`]))}
      {select("km", "Kilométrage", "Tous", [20000, 50000, 80000, 120000].map((n) => [n, `Moins de ${n.toLocaleString("fr-FR")} km`]))}
      {group("vendeur", "Proposé par", [["particulier", "Particulier"], ["pro", "Professionnel"]])}
      {active > 0 && <button type="button" className="btn btn-quiet self-start" onClick={() => go(clear)}>Effacer les filtres</button>}
    </div>
  );

  return (
    <div data-mode={f.mode}>
      <div className="bg-mode text-white transition-colors duration-300">
        {!open && (
          <div className="wrap py-3 lg:hidden">
            <button type="button" onClick={() => setOpen(true)} className="flex min-h-14 w-full items-center gap-3 rounded-xl bg-white px-4 text-left text-ink">
              <Search size={21} className="shrink-0 text-mode" aria-hidden />
              <span className="min-w-0"><span className="block truncate font-semibold">{[f.mode === "louer" ? "Louer" : "Acheter", f.q, f.ville ?? "toute la France"].filter(Boolean).join(", ")}</span>
                <span className="block text-[0.95rem] leading-tight text-bitume">{f.mode === "acheter" ? "Modifier la recherche" : f.du && f.au ? `Du ${dateShort(f.du)} au ${dateShort(f.au)}` : "Ajouter des dates"}</span></span>
            </button>
          </div>
        )}
        <form key={[f.mode, f.ville, f.q, f.du, f.au].join()} className={`wrap flex-col gap-3 py-5 lg:flex lg:flex-row lg:items-end ${open ? "flex" : "hidden"}`} onSubmit={(e) => {
          e.preventDefault();
          setOpen(false);
          const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          const du = d.du, au = du && (!d.au || d.au < du) ? addDays(du, 1) : d.au;
          go({ q: d.q?.trim(), ville: d.ville?.trim(), du, au: du ? au : "" });
        }}>
          <fieldset className="inline-flex rounded-[10px] bg-black/25 p-1 lg:self-end">
            <legend className="sr-only">Louer ou acheter</legend>
            {(["louer", "acheter"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={f.mode === m} onClick={() => go({ mode: m, prix: undefined, du: undefined, au: undefined })}
                className={`min-h-10 flex-1 rounded-[7px] px-5 font-semibold ${f.mode === m ? "bg-white text-mode" : "hover:bg-white/15"}`}>{m === "louer" ? "Louer" : "Acheter"}</button>
            ))}
          </fieldset>
          <label className="flex-1"><span className="mb-1 block font-medium">Marque ou modèle</span><input name="q" defaultValue={f.q} placeholder="Toutes" className="field" /></label>
          <label className="flex-1"><span className="mb-1 block font-medium">Ville</span><input name="ville" list="villes" defaultValue={f.ville} placeholder="Toute la France" autoComplete="off" className="field" /></label>
          <datalist id="villes">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
          {f.mode === "louer" && (
            <div className="grid grid-cols-2 gap-3 lg:flex-[1.3]">
              <label className="min-w-0"><span className="mb-1 block font-medium">Départ</span><input name="du" type="date" min={today} defaultValue={f.du} className="field" /></label>
              <label className="min-w-0"><span className="mb-1 block font-medium">Retour</span><input name="au" type="date" min={today} defaultValue={f.au} className="field" /></label>
            </div>
          )}
          <button className="btn bg-white text-mode hover:bg-priorite hover:text-ink">Rechercher</button>
        </form>
      </div>

      <div className="wrap grid gap-10 pt-7 lg:grid-cols-[17rem_1fr]">
        <aside aria-label="Filtres" className="hidden lg:block">{panel}</aside>
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-[1.75rem]" aria-live="polite">{plural(total, "voiture")} {f.mode === "louer" ? "à louer" : "à vendre"}{f.ville ? `, ${f.ville}` : ""}</h1>
            <div className="flex w-full gap-2 sm:w-auto">
              <button type="button" className="btn btn-line flex-1 lg:hidden" onClick={() => sheet.current?.showModal()}>
                <SlidersHorizontal size={18} aria-hidden />Filtres{active ? ` (${active})` : ""}
              </button>
              <label className="flex-1 sm:flex-none"><span className="sr-only">Trier</span>
                <select className="field" value={f.tri} onChange={(e) => go({ tri: e.target.value })}>
                  <option value="recent">Plus récentes</option><option value="prix">Prix croissant</option><option value="prix-desc">Prix décroissant</option>
                  <option value="km">Moins de km</option><option value="note">Mieux notées</option>
                </select></label>
            </div>
          </div>
          <div className={busy ? "opacity-50 transition-opacity" : ""} aria-busy={busy}>{children}</div>
        </div>
      </div>

      <dialog ref={sheet} aria-label="Filtres" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
        className="mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white p-0 open:flex">
        <div className="flex items-center justify-between border-b border-ligne px-5 py-3">
          <h2 className="text-2xl">Filtres</h2>
          <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-brume" aria-label="Fermer les filtres" onClick={() => sheet.current?.close()}><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{panel}</div>
        <div className="border-t border-ligne p-4"><button type="button" className="btn btn-main w-full" onClick={() => sheet.current?.close()}>Voir {plural(total, "voiture")}</button></div>
      </dialog>
    </div>
  );
}
