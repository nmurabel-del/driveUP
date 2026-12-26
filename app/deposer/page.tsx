import type { Metadata } from "next";
import { ListingForm } from "@/components/listing-form";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Déposer une annonce" };
export default async function Page() {
  const u = await currentUser();
  return (
    <div className="wrap pt-9">
      <h1 className="mb-8 text-[clamp(2.1rem,4.5vw,3rem)]">Déposer une annonce</h1>
      <ListingForm logged={!!u} city={u?.city} />
    </div>
  );
}
