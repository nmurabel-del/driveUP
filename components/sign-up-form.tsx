"use client";
import { useState } from "react";
import { signUp } from "@/lib/actions";
import { ActionForm, ContactFields, Field } from "./ui";

export function SignUpForm({ next }: { next: string }) {
  const [kind, setKind] = useState("particulier");
  return (
    <ActionForm action={signUp} submit="Créer mon compte" className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <fieldset><legend className="label">Vous êtes</legend><div className="grid grid-cols-2 gap-2">
        {[["particulier", "Particulier"], ["pro", "Professionnel"]].map(([v, l]) => <label key={v} className="choice"><input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} />{l}</label>)}
      </div></fieldset>
      {kind === "pro" && <Field label="Nom de la société" name="company" required autoComplete="organization" />}
      <ContactFields />
      <Field label="Ville" name="city" required autoComplete="address-level2" />
      <Field label="Mot de passe" name="password" type="password" minLength={8} required autoComplete="new-password" hint="8 caractères au minimum." />
    </ActionForm>
  );
}
