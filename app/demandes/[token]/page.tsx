import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyLink } from "@/components/copy-link";
import { RequestView } from "@/components/request-view";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { requestByToken } from "@/lib/queries";

export const metadata: Metadata = { title: "Suivi de votre demande", robots: { index: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ envoyee?: string }> }) {
  const req = requestByToken((await params).token);
  if (!req) notFound();
  const sent = !!(await searchParams).envoyee;
  const user = await currentUser();
  const owner = db().prepare("SELECT COALESCE(company, name) AS name, phone, email FROM users WHERE id = ?").get(req.car.owner_id) as { name: string; phone: string; email: string };
  return (
    <RequestView req={req} side="client" owner={owner}>
      {(sent || !req.user_id) && (
        <div role="status" className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-nationale-soft px-5 py-4">
          <div className="max-w-[60ch]">
            {sent && <p className="font-sign text-xl font-bold">Demande envoyée à {owner.name}</p>}
            {!req.user_id && <p>Gardez le lien de cette page : il permet de suivre votre demande depuis n’importe quel appareil. Ne le partagez pas.</p>}
          </div>
          {!req.user_id && <div className="flex flex-wrap gap-2"><CopyLink />{!user && <Link href="/inscription?next=/demandes" className="btn btn-sm btn-line">Créer un compte</Link>}</div>}
        </div>
      )}
    </RequestView>
  );
}
