import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/sign-up-form";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Créer un compte" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await currentUser()) redirect("/espace");
  const { next = "" } = await searchParams;
  return (
    <div className="wrap max-w-[500px] pt-12">
      <h1 className="text-[2.35rem]">Créer un compte</h1>
      <p className="mb-8 mt-2 text-lg text-bitume">Vos annonces et vos demandes au même endroit, sur tous vos appareils.</p>
      <SignUpForm next={next} />
      <p className="mt-6">Déjà inscrit ? <Link className="font-semibold text-autoroute underline underline-offset-4" href={`/connexion${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Se connecter</Link></p>
    </div>
  );
}
