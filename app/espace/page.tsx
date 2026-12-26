import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CarImage } from "@/components/car-card";
import { RequestRow } from "@/components/request-row";
import { ActionForm, CarTag, Empty, Field, Price } from "@/components/ui";
import { deleteCar, markRented, returnCar, setCarStatus, signOut } from "@/lib/actions";
import { currentUser } from "@/lib/auth";
import { SOLD } from "@/lib/constants";
import { addDays, fcfa, today } from "@/lib/format";
import { carsOf, requestsForOwner } from "@/lib/queries";
import type { Car, CarStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Mon espace" };

export default async function Page() {
  const u = await currentUser();
  if (!u) redirect("/connexion?next=/espace");
  const cars = carsOf(u.id), reqs = requestsForOwner(u.id);
  const pending = reqs.filter((r) => r.status === "pending").length;
  const coming = reqs.filter((r) => r.type === "rent" && r.status === "accepted" && r.end_date! >= today() && !r.returned_on);
  const out = cars.filter((c) => c.status !== "sold" && c.until).length;
  const facts: [string, string][] = [
    [String(pending), pending > 1 ? "demandes à traiter" : "demande à traiter"],
    [String(out), out > 1 ? "voitures en location" : "voiture en location"],
    [fcfa(coming.reduce((s, r) => s + r.total, 0)), "de locations en cours et à venir"],
  ];
  return (
    <div className="wrap pt-9">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="title-page">Mon espace</h1>
        <div className="flex gap-2"><Link href="/espace/profil" className="btn btn-sm btn-line">Mon profil</Link><form action={signOut}><button className="btn btn-sm btn-quiet">Se déconnecter</button></form></div>
      </div>
      {cars.length > 0 && <dl className="mt-7 grid gap-x-10 gap-y-4 rounded-card bg-surface px-6 py-6 sm:grid-cols-3">
        {facts.map(([n, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-second">{l}</dt><dd className="whitespace-nowrap text-[30px] font-medium leading-tight tracking-[-0.02em]">{n}</dd></div>)}
      </dl>}
      <div className="mt-12 grid gap-14 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 title-block">Demandes reçues</h2>
          {reqs.length ? <ul className="-mx-3 divide-y divide-line">{reqs.map((r) => <RequestRow key={r.id} r={r} by={r.name} href={`/espace/demandes/${r.id}`} />)}</ul>
            : <p className="rounded-card bg-surface p-6 text-second">{cars.length ? "Aucune demande pour l’instant. Des photos nettes et une description précise aident à en recevoir." : "Les demandes apparaîtront ici dès que votre annonce sera en ligne."}</p>}
        </section>
        <section>
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="title-block">Mes annonces</h2>{cars.length > 0 && <Link href="/deposer" className="btn btn-sm btn-main">Ajouter une voiture</Link>}</div>
          {cars.length ? <ul className="space-y-6">{cars.map((c) => <MyCar key={c.id} c={c} />)}</ul>
            : <Empty title="Votre première annonce" text="Comptez trois minutes : quelques informations, un prix, des photos." href="/deposer" cta="Déposer une annonce" />}
        </section>
      </div>
    </div>
  );
}

function MyCar({ c }: { c: Car }) {
  const id = <input type="hidden" name="id" value={c.id} />;
  const to = (status: CarStatus, label: string, ask?: string) => (
    <ActionForm action={setCarStatus} submit={label} button="btn btn-sm btn-line" className="flex flex-col items-start gap-2" confirm={ask}>{id}<input type="hidden" name="status" value={status} /></ActionForm>
  );
  const sold = c.status === "sold", T = today();
  return (
    <li className="rounded-card border border-line p-4">
      <div className="flex gap-4">
        <Link href={`/vehicules/${c.id}`} className={`h-24 w-36 shrink-0 overflow-hidden rounded-lg ${c.status === "active" ? "" : "opacity-60"}`}><CarImage car={c} /></Link>
        <div className="min-w-0">
          <h3 className="mb-1.5 text-xl leading-tight"><Link href={`/vehicules/${c.id}`} className="hover:underline">{c.brand} {c.model}</Link></h3>
          <CarTag car={c} />
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{c.rent_price != null && <Price mode="louer" value={c.rent_price} />}{c.sale_price != null && <Price mode="acheter" value={c.sale_price} />}</div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-start gap-2">
        {!sold && c.until && <ActionForm action={returnCar} submit="Voiture rendue" button="btn btn-sm btn-main">{id}</ActionForm>}
        {!sold && !c.until && c.rent_price != null && (
          <details className="open:basis-full">
            <summary className="btn btn-sm btn-line inline-flex">Marquer louée</summary>
            <ActionForm action={markRented} submit="Enregistrer la location" button="btn btn-sm btn-main" className="mt-3 max-w-sm space-y-3 rounded-card bg-surface p-4">
              {id}<Field label="Retour prévu le" name="until" type="date" min={T} max={addDays(T, 365)} required hint="Pour une location conclue hors du site. Les demandes acceptées ici sont suivies toutes seules." />
            </ActionForm>
          </details>
        )}
        {!sold && c.sale_price != null && to("sold", "Marquer vendue", SOLD)}
        {c.status === "active" ? to("paused", "Mettre en pause") : to("active", "Remettre en ligne")}
        {!sold && <Link href={`/vehicules/${c.id}/modifier`} className="btn btn-sm btn-line">Modifier</Link>}
        <ActionForm action={deleteCar} submit="Supprimer" button="btn btn-sm btn-quiet !text-stop" className="flex flex-col items-start gap-2" confirm={`Supprimer l’annonce ${c.brand} ${c.model} ? Ses photos, ses demandes et ses avis seront effacés définitivement.`}>{id}</ActionForm>
      </div>
    </li>
  );
}
