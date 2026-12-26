"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { CITIES, type Mode } from "@/lib/constants";
import { addDays } from "@/lib/format";
import { RouteLine } from "./route-line";

export function Hero({ today }: { today: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("louer");
  const [du, setDu] = useState("");
  const [au, setAu] = useState("");
  // Prépare la page de résultats pour que la recherche paraisse immédiate.
  useEffect(() => router.prefetch(`/vehicules?mode=${mode}`), [mode, router]);
  const cell = "block min-w-0 rounded-control px-4 py-2.5 transition-colors hover:bg-surface focus-within:bg-surface";
  const input = "h-7 w-full bg-transparent text-base outline-none placeholder:text-muted sm:text-[17px]";
  const cap = "block text-[14px] text-muted";

  return (
    <section className="relative -mt-[65px]">
      <div className="relative flex h-[620px] flex-col overflow-hidden bg-[#8fa3ad] sm:h-[660px] lg:h-[min(88dvh,820px)] lg:min-h-[640px]">
        <picture>
          <source media="(max-width: 640px)" srcSet="/scenes/route-mobile.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/scenes/route.webp" alt="Une voiture prend la route vers les collines au coucher du soleil" width={2132} height={1733} fetchPriority="high"
            className="settle absolute inset-0 h-full w-full object-cover object-bottom sm:object-[50%_45%] lg:object-[50%_38%]" />
        </picture>
        {/* Assombrit le ciel derrière le texte, rien d'autre */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(28_25_23/.72),rgb(28_25_23/.38)_38%,transparent_62%),linear-gradient(90deg,rgb(28_25_23/.35),transparent_45%)]" />
        <div className="wrap relative pt-28 text-white lg:pt-[calc(64px+5vh)]">
          <h1 className="enter max-w-[17ch] text-[40px] leading-[1.05] tracking-[-0.03em] sm:text-[52px] xl:text-[64px]">Louez ou achetez la voiture garée près de chez vous</h1>
          <p className="enter mt-5 max-w-[24rem] text-lg leading-7 text-white/90 sm:text-xl" style={{ animationDelay: "60ms" }}>À un particulier ou à un professionnel, sans créer de compte</p>
        </div>
      </div>

      <div className="wrap relative z-10 -mt-28 lg:-mt-16">
        <form className="enter rounded-panel bg-white p-3 shadow-[0_8px_32px_rgb(28_25_23/.14)]" style={{ animationDelay: "120ms" }} onSubmit={(e) => {
          e.preventDefault();
          const p = new URLSearchParams({ mode });
          for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === "string" && v.trim()) p.set(k, v.trim());
          if (mode === "louer" && du && !au) p.set("au", addDays(du, 1));
          router.push(`/vehicules?${p}`);
        }}>
          <div role="group" aria-label="Que voulez-vous faire ?" className="switch">
            {(["louer", "acheter"] as const).map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === "louer" ? "Louer" : "Acheter"}</button>)}
          </div>
          <div className="mt-2 flex flex-col gap-1 lg:flex-row lg:items-center">
            <label className={`${cell} lg:w-[27%]`}><span className={cap}>Ville</span><input name="ville" list="villes" placeholder="Toute la France" autoComplete="off" className={input} /></label>
            <datalist id="villes">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            {mode === "louer" ? (
              <div key="louer" className="swap grid flex-1 grid-cols-2 items-center lg:grid-cols-[1fr_72px_1fr]">
                <label className={cell}><span className={cap}>Départ</span><input name="du" type="date" min={today} value={du} onChange={(e) => { setDu(e.target.value); if (au && au < e.target.value) setAu(""); }} className={input} /></label>
                <RouteLine className="hidden lg:flex" />
                <label className={cell}><span className={cap}>Retour</span><input name="au" type="date" min={du || today} value={au} onChange={(e) => setAu(e.target.value)} className={input} /></label>
              </div>
            ) : (
              <div key="acheter" className="swap grid flex-1 grid-cols-2 items-center">
                <label className={cell}><span className={cap}>Marque ou modèle</span><input name="q" placeholder="Volkswagen Polo" className={input} /></label>
                <label className={cell}><span className={cap}>Budget maximum</span><input name="prix" type="number" min={100} step={100} inputMode="numeric" placeholder="15 000 €" className={input} /></label>
              </div>
            )}
            <button className="btn btn-main min-h-14 px-7 text-[17px]"><Search size={18} strokeWidth={1.75} aria-hidden />Rechercher</button>
          </div>
        </form>
      </div>
    </section>
  );
}
