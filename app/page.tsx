import Link from "next/link";
import { CarCard } from "@/components/car-card";
import { Estimator } from "@/components/estimator";
import { Hero } from "@/components/hero";
import type { Mode } from "@/lib/constants";
import { today } from "@/lib/format";
import { bodyCounts, latestCars } from "@/lib/queries";

export const dynamic = "force-dynamic";

const STEPS = [
  ["Trouvez votre voiture", "Filtrez par ville, dates et budget. Les prix affichés sont les prix à payer, sans frais ajoutés."],
  ["Envoyez votre demande", "Vos dates, votre nom, un moyen de vous joindre : c’est tout. Vous recevez un lien de suivi pour échanger avec le propriétaire."],
  ["Récupérez les clés", "Le propriétaire accepte, vous convenez d’un rendez-vous. Le règlement se fait entre vous, à la remise des clés."],
];

function Latest({ mode, title, text }: { mode: Mode; title: string; text: string }) {
  return (
    <section data-mode={mode} className="wrap mt-16 sm:mt-20">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div><h2 className="text-[clamp(1.9rem,3.6vw,2.6rem)]">{title}</h2><p className="mt-1.5 text-lg text-bitume">{text}</p></div>
        <Link href={`/vehicules?mode=${mode}`} className="btn btn-line text-mode">Voir toutes les voitures {mode === "louer" ? "à louer" : "à vendre"}</Link>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {latestCars(mode, 6).map((c) => <CarCard key={c.id} car={c} mode={mode} query={`?mode=${mode}`} />)}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero counts={bodyCounts()} today={today()} />
      <Latest mode="louer" title="À louer en ce moment" text="Pour une journée, un week-end ou les vacances." />
      <Latest mode="acheter" title="À vendre en ce moment" text="Des occasions à voir et à essayer avant de vous décider." />
      <section className="mt-24 bg-brume py-16 sm:py-20">
        <div className="wrap">
          <h2 className="text-[clamp(1.9rem,3.6vw,2.6rem)]">De la recherche aux clés</h2>
          <ol className="mt-9 grid gap-9 md:grid-cols-3 md:gap-10">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-5">
                {/* Borne kilométrique */}
                <span aria-hidden className="flex h-[4.75rem] w-14 shrink-0 flex-col overflow-hidden rounded-t-full rounded-b-[5px] border border-[#b9c4d2] bg-white text-center">
                  <span className="h-7 bg-priorite" /><span className="font-sign text-3xl font-bold leading-[2.9rem]">{i + 1}</span>
                </span>
                <div><h3 className="text-2xl">{t}</h3><p className="mt-2 text-bitume">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Estimator />
    </>
  );
}
