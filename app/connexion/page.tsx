import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, Field } from "@/components/ui";
import { signIn } from "@/lib/actions";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Se connecter" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await currentUser()) redirect("/espace");
  const { next = "" } = await searchParams;
  return (
    <div className="wrap max-w-[500px] pt-12">
      <h1 className="title-page">Se connecter</h1>
      <p className="mb-8 mt-2 text-lg text-second">Pour gérer vos annonces et vos demandes. Louer ou acheter ne demande pas de compte.</p>
      <ActionForm action={signIn} submit="Se connecter" pending="Connexion…" className="space-y-5">
        <input type="hidden" name="next" value={next} />
        <Field label="E-mail" name="email" type="email" autoComplete="email" required />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
      </ActionForm>
      <p className="mt-6">Pas encore de compte ? <Link className="link" href={`/inscription${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Créer un compte</Link></p>
    </div>
  );
}
