import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CarImage } from "@/components/car-card";
import { RequestRow } from "@/components/request-row";
import { ActionForm, Empty, Price } from "@/components/ui";
import { deleteCar, setCarStatus, signOut } from "@/lib/actions";
import { currentUser } from "@/lib/auth";
import { euro, today } from "@/lib/format";
import { carsOf, requestsForOwner } from "@/lib/queries";
import type { Car, CarStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Mon espace" };
const LABEL: Record<CarStatus, string> = { active: "En ligne", paused: "En pause", sold: "Vendue" };

export default async function Page() {
  const u = await currentUser();
  if (!u) redirect("/connexion?next=/espace");
  const cars = carsOf(u.id), reqs = requestsForOwner(u.id);
  const pending = reqs.filter((r) => r.status === "pending").length;
  const coming = reqs.filter((r) => r.type === "rent" && r.status === "accepted" && r.end_date! >= today());
  const facts: [string, string][] = [
    [String(pending), pending > 1 ? "demandes à traiter" : "demande à traiter"],
    [String(coming.length), coming.length > 1 ? "locations à venir" : "location à venir"],
    [euro(coming.reduce((s, r) => s + r.total, 0)), "à recevoir sur ces locations"],
  ];
  return (
    <div className="wrap pt-9">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[clamp(2.1rem,4.5vw,3rem)]">Bonjour {u.name.split(" ")[0]}</h1>
        <div className="flex gap-2"><Link href="/espace/profil" className="btn btn-sm btn-line">Mon profil</Link><form action={signOut}><button className="btn btn-sm btn-quiet">Se déconnecter</button></form></div>
      </div>
      {cars.length > 0 && <dl className="mt-7 grid gap-x-10 gap-y-4 rounded-2xl bg-brume px-6 py-6 sm:grid-cols-3">
        {facts.map(([n, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-bitume">{l}</dt><dd className="font-sign text-4xl font-bold">{n}</dd></div>)}
      </dl>}
      <div className="mt-12 grid gap-14 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 text-[1.75rem]">Demandes reçues</h2>
          {reqs.length ? <ul className="-mx-3 divide-y divide-ligne">{reqs.map((r) => <RequestRow key={r.id} r={r} by={r.name} href={`/espace/demandes/${r.id}`} />)}</ul>
            : <p className="rounded-xl bg-brume p-6 text-bitume">{cars.length ? "Aucune demande pour l’instant. Des photos nettes et une description précise aident à en recevoir." : "Les demandes apparaîtront ici dès que votre annonce sera en ligne."}</p>}
        </section>
        <section>
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-[1.75rem]">Mes annonces</h2>{cars.length > 0 && <Link href="/deposer" className="btn btn-sm btn-main">Ajouter une voiture</Link>}</div>
          {cars.length ? <ul className="space-y-6">{cars.map((c) => <MyCar key={c.id} c={c} />)}</ul>
            : <Empty title="Votre première annonce" text="Comptez trois minutes : quelques informations, un prix, des photos." href="/deposer" cta="Déposer une annonce" />}
        </section>
      </div>
    </div>
  );
}

function MyCar({ c }: { c: Car }) {
  const to = (status: CarStatus, label: string) => (
    <ActionForm action={setCarStatus} submit={label} button="btn btn-sm btn-line"><input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value={status} /></ActionForm>
  );
  return (
    <li className="rounded-2xl border border-ligne p-4">
      <div className="flex gap-4">
        <Link href={`/vehicules/${c.id}`} className={`h-24 w-36 shrink-0 overflow-hidden rounded-lg ${c.status === "active" ? "" : "opacity-60"}`}><CarImage car={c} /></Link>
        <div className="min-w-0">
          <h3 className="text-xl"><Link href={`/vehicules/${c.id}`} className="hover:underline">{c.brand} {c.model}</Link></h3>
          <p className={c.status === "active" ? "font-medium text-nationale" : "font-medium text-bitume"}>{LABEL[c.status]}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{c.rent_price != null && <Price mode="louer" value={c.rent_price} />}{c.sale_price != null && <Price mode="acheter" value={c.sale_price} />}</div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-start gap-2">
        <Link href={`/vehicules/${c.id}/modifier`} className="btn btn-sm btn-line">Modifier</Link>
        {c.status === "active" ? to("paused", "Mettre en pause") : to("active", "Remettre en ligne")}
        {c.sale_price != null && c.status !== "sold" && to("sold", "Marquer vendue")}
        <ActionForm action={deleteCar} submit="Supprimer" button="btn btn-sm btn-quiet !text-stop" className="space-y-2" confirm={`Supprimer l’annonce ${c.brand} ${c.model} ? Ses photos, ses demandes et ses avis seront effacés définitivement.`}><input type="hidden" name="id" value={c.id} /></ActionForm>
      </div>
    </li>
  );
}
