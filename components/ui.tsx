"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { Check, CircleAlert, Star } from "lucide-react";
import type { RequestStatus, Result } from "@/lib/types";
import type { Mode } from "@/lib/constants";
import { CarArt } from "./car-art";
import { euro } from "@/lib/format";

export function Price({ mode, value, className = "" }: { mode: Mode; value: number; className?: string }) {
  return <span data-mode={mode} className={`plate ${className}`}>{euro(value)}{mode === "louer" && <small>/ jour</small>}</span>;
}

export function Rating({ value, count }: { value: number | null; count: number }) {
  if (!count || value == null) return null;
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium">
      <Star size={16} className="fill-priorite text-[#a87f00]" aria-hidden />
      <span className="sr-only">Note : </span>{value.toFixed(1).replace(".", ",")}<span className="font-normal text-bitume">({count} avis)</span>
    </span>
  );
}

export function Empty({ title, text, href, cta }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl bg-brume px-6 py-10 sm:px-10">
      <CarArt body="citadine" color="Blanc" className="mb-2 w-52" />
      <h2 className="text-2xl">{title}</h2>
      <p className="max-w-[55ch] text-bitume">{text}</p>
      {href && <Link href={href} className="btn btn-main mt-2">{cta}</Link>}
    </div>
  );
}

const STATUS: Record<RequestStatus, [string, string]> = {
  pending: ["En attente", "bg-priorite text-ink"], accepted: ["Acceptée", "bg-nationale text-white"],
  refused: ["Refusée", "bg-stop text-white"], cancelled: ["Annulée", "bg-ligne text-ink"],
};
export const StatusTag = ({ status }: { status: RequestStatus }) => (
  <span className={`inline-block rounded-md px-2.5 py-1 text-[0.95rem] font-semibold leading-tight ${STATUS[status][1]}`}>{STATUS[status][0]}</span>
);

export const FormError = ({ children }: { children?: string | null }) =>
  children ? (
    <p role="alert" className="flex items-start gap-2 rounded-[10px] bg-[#fbe9ea] px-3.5 py-3 font-medium text-[#8f1720]">
      <CircleAlert size={20} className="mt-0.5 shrink-0" aria-hidden />{children}
    </p>
  ) : null;

/** Formulaire relié à une action serveur : garde la saisie en cas d'erreur et bloque le double envoi. */
export function ActionForm({ action, children, submit, pending: wait = "Un instant…", className = "", button = "btn btn-main w-full", confirm, done, reset }: {
  action: (f: FormData) => Promise<Result>; children?: React.ReactNode; submit: React.ReactNode; pending?: string; className?: string;
  button?: string; confirm?: string; done?: string; reset?: boolean;
}) {
  const [busy, start] = useTransition();
  const [state, set] = useState<Result>();
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault();
      if (busy || (confirm && !window.confirm(confirm))) return;
      const fd = new FormData(e.currentTarget);
      set(undefined);
      start(async () => {
        const r = await action(fd);
        set(r);
        if (r && !r.error && reset) ref.current?.reset();
      });
    }}>
      {children}
      <FormError>{state?.error}</FormError>
      <button className={button} disabled={busy}>{busy ? wait : submit}</button>
      {done && state?.ok && <p role="status" className="flex items-center gap-2 font-medium text-nationale"><Check size={18} aria-hidden />{done}</p>}
    </form>
  );
}

type In = React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };
export function Field({ label, hint, className = "", ...p }: In) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      <input className="field" {...p} />
      {hint && <span className="hint mt-1.5 block">{hint}</span>}
    </label>
  );
}
export const ContactFields = ({ user }: { user?: { name: string; email: string; phone: string } | null }) => (
  <>
    <Field label="Votre nom" name="name" autoComplete="name" required defaultValue={user?.name} />
    <Field label="E-mail" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={user?.email} />
    <Field label="Téléphone" name="phone" type="tel" autoComplete="tel" required defaultValue={user?.phone} />
  </>
);
