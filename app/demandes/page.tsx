import type { Metadata } from "next";
import Link from "next/link";
import { RequestRow } from "@/components/request-row";
import { Empty } from "@/components/ui";
import { currentUser, guestTokens } from "@/lib/auth";
import { requestsForClient } from "@/lib/queries";

export const metadata: Metadata = { title: "Mes demandes" };
export default async function Page() {
  const u = await currentUser();
  const list = requestsForClient(u?.id ?? null, await guestTokens());
  return (
    <div className="wrap max-w-[900px] pt-9">
      <h1 className="text-[clamp(2.1rem,4.5vw,3rem)]">Mes demandes</h1>
      <p className="mb-8 mt-2 text-lg text-bitume">{u ? "Vos locations et vos demandes de visite." : <>Les demandes faites depuis cet appareil. <Link href="/connexion?next=/demandes" className="font-semibold text-autoroute underline underline-offset-4">Se connecter</Link> pour retrouver les autres.</>}</p>
      {list.length ? <ul className="-mx-3 divide-y divide-ligne">{list.map((r) => <RequestRow key={r.id} r={r} href={`/demandes/${r.token}`} />)}</ul>
        : <Empty title="Aucune demande en cours" text="Quand vous réservez une voiture ou demandez une visite, vous suivez la réponse ici." href="/vehicules" cta="Voir les voitures" />}
    </div>
  );
}
