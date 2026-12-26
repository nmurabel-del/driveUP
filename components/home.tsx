"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BODIES, type BodyType, type Mode } from "@/lib/constants";
import { fcfa, plural } from "@/lib/format";
import type { Car } from "@/lib/types";
import { CarCard } from "./car-card";

/** Une grande annonce et quatre petites, avec bascule louer / acheter. */
export function Latest({ cars }: { cars: Record<Mode, Car[]> }) {
  const [mode, setMode] = useState<Mode>("louer");
  const [first, ...rest] = cars[mode];
  return (
    <section className="wrap pt-20 sm:pt-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <h2 className="title-section">Tout juste arrivées</h2>
        <div role="group" aria-label="Annonces affichées" className="switch">
          {(["louer", "acheter"] as const).map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === "louer" ? "À louer" : "À vendre"}</button>)}
        </div>
      </div>
      {first && (
        <div key={mode} className="swap grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1 lg:row-span-2"><CarCard car={first} mode={mode} query={`?mode=${mode}`} large /></div>
          {rest.slice(0, 4).map((c) => <CarCard key={c.id} car={c} mode={mode} query={`?mode=${mode}`} />)}
        </div>
      )}
      <Link href={`/vehicules?mode=${mode}`} className="btn btn-line mt-10">Voir toutes les voitures {mode === "louer" ? "à louer" : "à vendre"}</Link>
    </section>
  );
}

const SCENES: [BodyType, string, string][] = [
  ["suv", "lc80", "La ville, la nationale et les pistes"], ["pickup", "hilux", "Charger, tirer, passer partout"],
  ["utilitaire", "hiace", "Un groupe, un mariage, une tournée"], ["berline", "corolla", "Les trajets de tous les jours"],
  ["citadine", "polo", "Se garer partout, consommer peu"], ["coupe", "serie4", "Le plaisir de conduire à deux"],
];
/** Survoler ou parcourir au clavier un type change la photo. */
export function Types({ counts }: { counts: Record<string, Record<Mode, number>> }) {
  const [on, setOn] = useState(0);
  const [load, setLoad] = useState(false);
  const total = (b: BodyType) => (counts[b]?.louer ?? 0) + (counts[b]?.acheter ?? 0);
  const href = (b: BodyType) => `/vehicules?mode=${counts[b]?.louer ? "louer" : "acheter"}&type=${b}`;
  return (
    <section className="wrap pt-24 sm:pt-32">
      <h2 className="title-section mb-10">Quelle voiture pour quel trajet</h2>
      {/* Grand écran : liste et photo */}
      <div className="hidden gap-12 lg:grid lg:grid-cols-[1fr_1.7fr]" onPointerEnter={() => setLoad(true)} onFocus={() => setLoad(true)}>
        <ul className="flex flex-col justify-between">
          {SCENES.map(([b, , why], i) => (
            <li key={b} className="border-b border-line last:border-0">
              <Link href={href(b)} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} className="group flex h-full items-center gap-4 py-3.5">
                <span aria-hidden className={`h-9 w-1 rounded-full transition-colors duration-200 ${on === i ? "bg-accent" : "bg-transparent"}`} />
                <span className="flex-1"><span className={`block text-2xl tracking-[-0.01em] transition-colors duration-200 ${on === i ? "text-ink" : "text-muted"}`}>{BODIES[b]}</span>
                  <span className="block text-[15px] text-muted">{why}</span></span>
                <span className="num text-[15px] text-muted">{plural(total(b), "offre")}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="relative min-h-[520px] overflow-hidden rounded-panel bg-surface">
          {SCENES.map(([b, img], i) => (load || i === on) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={b} src={`/cars/${img}.webp`} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${on === i ? "opacity-100" : "opacity-0"}`} />
          ))}
        </div>
      </div>
      {/* Mobile et tablette : défilement horizontal */}
      <ul className="no-bar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:hidden">
        {SCENES.map(([b, img, why]) => (
          <li key={b} className="w-[72vw] max-w-[320px] shrink-0 snap-start">
            <Link href={href(b)} className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/cars/${img}.webp`} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-card object-cover" />
              <span className="mt-3 block text-xl">{BODIES[b]}</span><span className="block text-[15px] text-muted">{why}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Le montant glisse vers sa nouvelle valeur. */
function useTween(to: number) {
  const [v, setV] = useState(to);
  const cur = useRef(to);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.current = to; setV(to); return; }
    const from = cur.current, t0 = performance.now();
    let id = requestAnimationFrame(function step(t) {
      const k = Math.min(1, (t - t0) / 300), e = 1 - (1 - k) ** 3;
      setV(cur.current = Math.round(from + (to - from) * e));
      if (k < 1) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [to]);
  return v;
}

export function Owners() {
  const [price, setPrice] = useState(40000);
  const [days, setDays] = useState(6);
  const shown = useTween(price * days);
  const fill = (v: number, min: number, max: number) => ({ "--fill": `${((v - min) / (max - min)) * 100}%` }) as React.CSSProperties;
  return (
    <section className="wrap pt-24 sm:pt-32">
      <div className="grid overflow-hidden rounded-panel bg-surface lg:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/scenes/conducteur.webp" alt="Un conducteur souriant au volant de sa voiture" loading="lazy" className="h-64 w-full object-cover object-[50%_30%] sm:h-96 lg:h-full lg:object-right" />
        <div className="p-6 sm:p-12 lg:p-14">
          <h2 className="title-section max-w-[14ch]">Votre voiture dort dans la parcelle</h2>
          <p className="mt-4 max-w-[46ch] text-lg text-second">Louez-la les jours où elle ne sert pas, ou vendez-la. Vous fixez le prix et vous choisissez à qui vous la confiez.</p>
          <div className="mt-8 rounded-card bg-white p-5 sm:p-6">
            <output className="flex flex-wrap items-baseline gap-x-3" aria-label="Estimation mensuelle"><span className="text-[36px] sm:text-[44px] font-medium leading-none tracking-[-0.03em]">{fcfa(shown)}</span><span className="text-second">par mois, avant assurance et entretien</span></output>
            <label className="mt-6 block text-[15px]"><span className="flex justify-between"><span className="text-second">Prix par jour</span><span className="num font-medium">{fcfa(price)}</span></span>
              <input type="range" min={10000} max={150000} step={5000} value={price} onChange={(e) => setPrice(+e.target.value)} className="slider" style={fill(price, 10000, 150000)} /></label>
            <label className="mt-3 block text-[15px]"><span className="flex justify-between"><span className="text-second">Jours loués par mois</span><span className="num font-medium">{days}</span></span>
              <input type="range" min={1} max={30} value={days} onChange={(e) => setDays(+e.target.value)} className="slider" style={fill(days, 1, 30)} /></label>
          </div>
          <Link href="/deposer" className="btn btn-main mt-6">Déposer une annonce</Link>
        </div>
      </div>
    </section>
  );
}
