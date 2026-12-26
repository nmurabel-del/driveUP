import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ListingForm } from "@/components/listing-form";
import { currentUser } from "@/lib/auth";
import { getCar } from "@/lib/queries";

export const metadata: Metadata = { title: "Modifier l’annonce" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await currentUser();
  if (!u) redirect(`/connexion?next=/vehicules/${Number(id)}/modifier`);
  const car = getCar(Number(id));
  if (!car || car.owner_id !== u.id) notFound();
  return (
    <div className="wrap pt-9">
      <h1 className="mb-8 text-[clamp(2.1rem,4.5vw,3rem)]">Modifier votre {car.brand} {car.model}</h1>
      <ListingForm car={car} logged />
    </div>
  );
}
