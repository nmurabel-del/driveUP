import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Check, MapPin } from "lucide-react";
import { Booking } from "@/components/booking";
import { CarCard } from "@/components/car-card";
import { Gallery } from "@/components/gallery";
import { Reviews } from "@/components/reviews";
import { CarTag, Price, Rating } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { BODIES, type Mode } from "@/lib/constants";
import { isDate, num, today } from "@/lib/format";
import { busyRanges, carReviews, getCar, similarCars } from "@/lib/queries";

type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCar(Number((await params).id));
  return c ? { title: `${c.brand} ${c.model} ${c.year} à ${c.city}`, description: c.description.slice(0, 155) } : {};
}

export default async function Page({ params, searchParams }: P) {
  const car = getCar(Number((await params).id));
  const user = await currentUser();
  const mine = !!car && user?.id === car.owner_id;
  if (!car || (car.status === "paused" && !mine)) notFound();
  const sp = await searchParams;
  let mode: Mode = sp.mode === "acheter" ? "acheter" : "louer";
  if (mode === "louer" && car.rent_price == null) mode = "acheter";
  if (mode === "acheter" && car.sale_price == null) mode = "louer";
  const T = today();
  const dates = isDate(sp.du) && isDate(sp.au) && sp.du >= T && sp.au >= sp.du ? { du: sp.du, au: sp.au } : {};
  const reviews = carReviews(car.id);
  const specs: [string, string][] = [
    ["Année", String(car.year)], ["Kilométrage", `${num(car.km)} km`], ["Énergie", car.fuel], ["Boîte", car.gearbox], ["Type", BODIES[car.body]],
    ["Places", String(car.seats)], ["Portes", String(car.doors)], ...(car.power ? [["Puissance", `${car.power} ch`] as [string, string]] : []), ["Couleur", car.color],
  ];
  return (
    <div className="wrap pt-6 sm:pt-9">
      {mine && (
        <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card bg-accent-soft px-5 py-4">
          <p className="font-medium">{sp.publiee === "1" ? "Votre annonce est en ligne. Voici ce que voient les visiteurs." : sp.publiee ? "Vos modifications sont enregistrées." : "C’est votre annonce."}</p>
          <div className="flex gap-2"><Link className="btn btn-sm btn-line" href={`/vehicules/${car.id}/modifier`}>Modifier</Link><Link className="btn btn-sm btn-line" href="/espace">Mes annonces</Link></div>
        </div>
      )}
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_25rem]">
        <div className="min-w-0"><Gallery car={car} /></div>
        <div className="lg:row-span-2">
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:p-1">
            <h1 className="title-page">{car.brand} {car.model}</h1>
            {car.version && <p className="mt-1 text-lg text-second">{car.version}</p>}
            <p className="mb-6 mt-3 flex flex-wrap items-center gap-x-5 gap-y-1"><span className="flex items-center gap-1.5"><MapPin size={18} aria-hidden />{car.city}</span><Rating value={car.rating} count={car.reviews} /></p>
            {!mine && car.status === "active" && car.until && car.rent_price != null && <div className="mb-4 rounded-card bg-accent-soft p-4"><CarTag car={car} /><p className="mt-1">Vous pouvez déjà la réserver pour une date suivante.</p></div>}
            {car.status === "sold" ? <div className="rounded-card bg-surface p-6"><p className="text-xl font-medium">Cette voiture est vendue</p><Link className="btn btn-main mt-4" href={`/vehicules?mode=acheter&type=${car.body}`}>Voir des voitures semblables</Link></div>
              : mine ? <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-2xl"><CarTag car={car} />{car.rent_price != null && <Price mode="louer" value={car.rent_price} />}{car.sale_price != null && <Price mode="acheter" value={car.sale_price} />}</div>
              : <Booking car={{ id: car.id, rent_price: car.rent_price, sale_price: car.sale_price, deposit: car.deposit }} busy={busyRanges(car.id)} today={T} initial={{ mode, ...dates }}
                  user={user && { name: user.name, email: user.email, phone: user.phone }} />}
          </div>
        </div>
        <div className="min-w-0 space-y-12">
          <section aria-label="Caractéristiques">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {specs.map(([k, v]) => <div key={k}><dt className="text-second">{k}</dt><dd className="text-xl font-medium">{v}</dd></div>)}
            </dl>
          </section>
          <section><h2 className="mb-3 title-block">Description</h2><p className="max-w-[68ch] whitespace-pre-line text-lg">{car.description}</p></section>
          {car.features.length > 0 && (
            <section><h2 className="mb-4 title-block">Équipements</h2>
              <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">{car.features.map((f) => <li key={f} className="flex items-center gap-2.5"><Check size={19} className="text-accent-ink" aria-hidden />{f}</li>)}</ul></section>
          )}
          <section className="flex flex-wrap items-center gap-5 rounded-card bg-surface p-6">
            <span aria-hidden className="grid size-14 place-items-center rounded-full bg-ink text-2xl font-medium text-white">{car.owner_name[0]}</span>
            <div className="flex-1"><h2 className="text-2xl">{car.owner_name}</h2>
              <p className="flex items-center gap-1.5 text-second">{car.owner_kind === "pro" && <BadgeCheck size={18} aria-hidden />}{car.owner_kind === "pro" ? "Professionnel" : "Particulier"}</p></div>
            <Link href={`/vendeurs/${car.owner_id}`} className="btn btn-line">Voir son profil</Link>
          </section>
          {reviews.length > 0 && <section><h2 className="mb-5 title-block">Avis</h2><Reviews list={reviews} /></section>}
        </div>
      </div>
      <section className="mt-20"><h2 className="mb-6 title-block">Dans le même esprit</h2>
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{similarCars(car, mode).map((c) => <CarCard key={c.id} car={c} mode={mode} query={`?mode=${mode}`} />)}</div></section>
    </div>
  );
}
