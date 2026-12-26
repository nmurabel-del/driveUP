import { Hero } from "@/components/hero";
import { Latest, Owners, Types } from "@/components/home";
import { Seen } from "@/components/seen";
import { today } from "@/lib/format";
import { bodyCounts, latestCars } from "@/lib/queries";

export const dynamic = "force-dynamic";

const STEPS = [
  ["Trouvez votre voiture", "Filtrez par ville, dates et budget. Le prix affiché est le prix à payer, sans frais ajoutés."],
  ["Envoyez votre demande", "Vos dates, votre nom, un moyen de vous joindre. Vous recevez un lien pour échanger avec le propriétaire."],
  ["Récupérez les clés", "Le propriétaire accepte, vous convenez d’un rendez-vous. Vous réglez entre vous, en espèces ou par Mobile Money."],
];

export default function Home() {
  return (
    <>
      <Hero today={today()} />
      <Latest cars={{ louer: latestCars("louer", 5), acheter: latestCars("acheter", 5) }} />
      <Types counts={bodyCounts()} />
      <section className="wrap grid items-center gap-12 pt-24 sm:pt-32 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/scenes/cles.webp" alt="Une conductrice reçoit les clés de sa voiture" loading="lazy" className="aspect-[5/4] w-full rounded-panel object-cover" />
        <div>
          <h2 className="title-section">De la recherche aux clés</h2>
          <Seen className="relative mt-10">
            {/* Trait d'itinéraire : il relie les trois étapes */}
            <span aria-hidden className="seen-line absolute bottom-24 left-[9px] top-3 w-0.5 origin-top bg-accent sm:bottom-20" />
            <ol className="space-y-10">
              {STEPS.map(([t, d], i) => (
                <li key={t} className="seen-item relative pl-12" style={{ transitionDelay: `${i * 160}ms` }}>
                  <span aria-hidden className={`absolute left-0 top-1.5 size-5 rounded-full border-[3px] border-accent ${i === STEPS.length - 1 ? "bg-white" : "bg-accent"}`} />
                  <h3 className="title-block">{t}</h3><p className="mt-2 max-w-[46ch] text-second">{d}</p>
                </li>
              ))}
            </ol>
          </Seen>
        </div>
      </section>
      <Owners />
    </>
  );
}
