import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, Field } from "@/components/ui";
import { updateProfile } from "@/lib/actions";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Mon profil" };
export default async function Page() {
  const u = await currentUser();
  if (!u) redirect("/connexion?next=/espace/profil");
  return (
    <div className="wrap max-w-[620px] pt-9">
      <h1 className="text-[2.35rem]">Mon profil</h1>
      <p className="mb-8 mt-2 text-lg text-bitume">Votre téléphone et votre e-mail ne sont transmis qu’aux personnes dont vous acceptez la demande. <Link className="font-semibold text-autoroute underline underline-offset-4" href={`/vendeurs/${u.id}`}>Voir mon profil public</Link></p>
      <ActionForm action={updateProfile} submit="Enregistrer" done="Profil enregistré" className="space-y-5">
        {u.kind === "pro" && <Field label="Nom de la société" name="company" required defaultValue={u.company ?? ""} />}
        <Field label="Votre nom" name="name" autoComplete="name" required defaultValue={u.name} />
        <Field label="Téléphone" name="phone" type="tel" autoComplete="tel" required defaultValue={u.phone} />
        <Field label="Ville" name="city" required defaultValue={u.city} />
        <label className="block"><span className="label">Présentation</span><textarea name="about" rows={4} maxLength={600} className="field" defaultValue={u.about ?? ""} placeholder="Vos disponibilités, le lieu de remise des clés…" /></label>
      </ActionForm>
    </div>
  );
}
