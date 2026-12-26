import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarCard } from "@/components/car-card";
import { Reviews } from "@/components/reviews";
import { Rating } from "@/components/ui";
import { dateFr, plural } from "@/lib/format";
import { carsOf, ownerReviews, publicUser } from "@/lib/queries";

type P = { params: Promise<{ id: string }> };
const find = async (p: P["params"]) => { const id = Number((await p).id); return Number.isInteger(id) ? publicUser(id) : null; };
export async function generateMetadata({ params }: P): Promise<Metadata> { const u = await find(params); return u ? { title: u.company ?? u.name } : {}; }

export default async function Page({ params }: P) {
  const u = await find(params);
  if (!u) notFound();
  const cars = carsOf(u.id, true), reviews = ownerReviews(u.id);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
  return (
    <div className="wrap pt-10">
      <header className="flex flex-wrap items-center gap-6 border-b border-ligne pb-9">
        <span aria-hidden className="grid size-20 place-items-center rounded-full bg-ink font-sign text-4xl font-bold text-white">{(u.company ?? u.name)[0]}</span>
        <div>
          <h1 className="text-[2.35rem]">{u.company ?? u.name}</h1>
          <p className="mt-1 flex flex-wrap gap-x-5 text-bitume"><span>{u.kind === "pro" ? "Professionnel" : "Particulier"} à {u.city}</span><span>Inscrit depuis {dateFr(u.created_at, { month: "long", year: "numeric" })}</span><Rating value={avg} count={reviews.length} /></p>
          {u.about && <p className="mt-3 max-w-[65ch]">{u.about}</p>}
        </div>
      </header>
      <h2 className="mb-6 mt-10 text-[1.75rem]">{cars.length ? `${plural(cars.length, "voiture")} en ligne` : "Aucune voiture en ligne pour le moment"}</h2>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{cars.map((c) => <CarCard key={c.id} car={c} />)}</div>
      {reviews.length > 0 && <section className="mt-16"><h2 className="mb-5 text-[1.75rem]">Avis reçus</h2><Reviews list={reviews} withCar /></section>}
    </div>
  );
}
