import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RequestView } from "@/components/request-view";
import { currentUser } from "@/lib/auth";
import { requestForOwner } from "@/lib/queries";

export const metadata: Metadata = { title: "Demande reçue" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await currentUser();
  const id = Number((await params).id);
  if (!u) redirect("/connexion?next=/espace");
  const req = Number.isInteger(id) ? requestForOwner(id, u.id) : null;
  if (!req) notFound();
  return <RequestView req={req} side="owner" owner={{ name: u.company ?? u.name, phone: u.phone, email: u.email }}>
    <Link href="/espace" className="mb-5 inline-flex items-center gap-2 font-medium text-bitume hover:text-ink"><ArrowLeft size={19} aria-hidden />Toutes les demandes</Link>
  </RequestView>;
}
