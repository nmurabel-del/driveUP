"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { BODIES, CITIES, type BodyType, type Mode } from "@/lib/constants";
import { addDays, plural } from "@/lib/format";
import { CarArt } from "./car-art";

const PARKED: [BodyType, string][] = [["citadine", "Rouge"], ["suv", "Vert"], ["berline", "Gris"], ["utilitaire", "Blanc"], ["cabriolet", "Jaune"], ["break", "Bleu"]];

export function Hero({ counts, today }: { counts: Record<string, Record<Mode, number>>; today: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("louer");
  const [du, setDu] = useState("");
  const [au, setAu] = useState("");
  const input = "w-full bg-transparent text-base sm:text-[1.125rem] font-medium text-ink placeholder:text-[#6b788d] outline-none h-7";
  const cell = "block rounded-[10px] px-3 py-2.5 sm:px-4 hover:bg-brume focus-within:bg-brume md:flex-1 min-w-0";
  // Prépare la page de résultats pour que la recherche paraisse immédiate.
  useEffect(() => router.prefetch(`/vehicules?mode=${mode}`), [mode, router]);

  return (
    <section data-mode={mode} className="overflow-hidden bg-[linear-gradient(#dfe9f5,#f4f7fb)] pt-5 sm:pt-9">
      <div className="wrap relative">
        {/* Les deux poteaux du panneau */}
        <div aria-hidden className="absolute inset-x-0 bottom-[-9rem] top-1/2 mx-auto hidden max-w-[900px] justify-between md:flex">
          <span className="w-4 bg-[#a4b0bf] shadow-[inset_-5px_0_0_#8a97a8]" /><span className="w-4 bg-[#a4b0bf] shadow-[inset_-5px_0_0_#8a97a8]" />
        </div>
        <div className="sign px-6 py-8 sm:px-12 sm:py-12">
          <svg aria-hidden viewBox="0 0 100 112" className="absolute right-16 top-12 hidden h-44 fill-white md:block lg:right-24 lg:h-52"><path d="M50 0 100 54H69V112H31V54H0Z" /></svg>
          <h1 className="max-w-[17ch] text-[clamp(2.35rem,6.2vw,4.6rem)]">Prenez le volant dès aujourd’hui</h1>
          <p className="mt-4 max-w-[52ch] text-lg text-white sm:text-xl">
            {mode === "louer" ? "Louez la voiture d’un particulier ou d’un professionnel près de chez vous. Sans créer de compte."
              : "Achetez une occasion à un particulier ou à un professionnel. Demandez une visite sans créer de compte."}
          </p>
          <form className="relative mt-7" onSubmit={(e) => {
            e.preventDefault();
            const p = new URLSearchParams({ mode });
            for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === "string" && v.trim()) p.set(k, v.trim());
            if (mode === "louer" && du && !au) p.set("au", addDays(du, 1));
            router.push(`/vehicules?${p}`);
          }}>
            <fieldset className="mb-3 inline-flex rounded-[10px] bg-black/25 p-1">
              <legend className="sr-only">Que voulez-vous faire ?</legend>
              {(["louer", "acheter"] as const).map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
                  className={`min-h-11 rounded-[7px] px-6 text-lg font-semibold ${mode === m ? "bg-white text-mode" : "text-white hover:bg-white/15"}`}>
                  {m === "louer" ? "Louer" : "Acheter"}
                </button>
              ))}
            </fieldset>
            <div className="flex flex-col gap-1 rounded-2xl bg-white p-2 text-ink md:flex-row md:items-center">
              <label className={cell}><span className="text-[0.95rem] text-bitume">Ville</span>
                <input name="ville" list="villes" placeholder="Toute la France" autoComplete="off" className={input} /></label>
              <datalist id="villes">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
              {mode === "louer" ? (
                <div className="grid grid-cols-2 md:flex md:flex-[1.6]">
                  <label className={cell}><span className="text-[0.95rem] text-bitume">Départ</span>
                    <input name="du" type="date" min={today} value={du} onChange={(e) => { setDu(e.target.value); if (au && au < e.target.value) setAu(""); }} className={input} /></label>
                  <label className={cell}><span className="text-[0.95rem] text-bitume">Retour</span>
                    <input name="au" type="date" min={du || today} value={au} onChange={(e) => setAu(e.target.value)} className={input} /></label>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:flex md:flex-[1.6]">
                  <label className={cell}><span className="text-[0.95rem] text-bitume">Marque ou modèle</span>
                    <input name="q" placeholder="Peugeot 208" className={input} /></label>
                  <label className={cell}><span className="text-[0.95rem] text-bitume">Budget maximum</span>
                    <input name="prix" type="number" min={100} step={100} inputMode="numeric" placeholder="15 000 €" className={input} /></label>
                </div>
              )}
              <button className="btn btn-main min-h-14 px-7 text-lg"><Search size={20} aria-hidden />Rechercher</button>
            </div>
          </form>
        </div>
      </div>

      {/* Les types de véhicules, garés le long du trottoir */}
      <nav aria-label="Types de véhicules" className="relative mt-8 sm:mt-10">
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[6.5rem] border-t-[7px] border-[#c3ccd8] bg-[#3a4658]">
          <div className="absolute inset-x-0 bottom-3 h-1 bg-[repeating-linear-gradient(90deg,#fff_0_44px,transparent_44px_88px)] opacity-80" />
        </div>
        <ul className="no-bar relative mx-auto flex max-w-[1240px] snap-x gap-1 overflow-x-auto px-4 sm:px-6">
          {PARKED.map(([b, color], i) => (
            <li key={b} className="min-w-[10.5rem] flex-1 snap-start">
              <Link href={`/vehicules?mode=${mode}&type=${b}`} className="group block rounded-xl pb-7 text-center text-white outline-offset-[-4px]">
                <span className="drive-in block" style={{ animationDelay: `${(PARKED.length - 1 - i) * 90}ms` }}>
                  <CarArt body={b} color={color} className="w-full transition-transform duration-300 ease-out group-hover:translate-x-2 motion-reduce:transform-none" />
                </span>
                <span className="block font-sign text-lg font-bold leading-tight underline-offset-4 group-hover:underline">{BODIES[b]}</span>
                <span className="block text-[0.95rem] text-white/80">{plural(counts[b]?.[mode] ?? 0, "annonce")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
