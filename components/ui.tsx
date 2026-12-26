"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { Check, CircleAlert, Star } from "lucide-react";
import type { Car, RequestStatus, Result } from "@/lib/types";
import type { Mode } from "@/lib/constants";
import { dateShort, fcfa, rentalPhase } from "@/lib/format";

export function Price({ mode, value, className = "" }: { mode: Mode; value: number; className?: string }) {
  return <span className={`num whitespace-nowrap font-medium ${className}`}>{fcfa(value)}{mode === "louer" && <span className="text-[0.85em] font-normal text-muted"> par jour</span>}</span>;
}

export function Rating({ value, count, short }: { value: number | null; count: number; short?: boolean }) {
  if (!count || value == null) return null;
  return (
    <span className="num inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[15px]">
      <Star size={14} className="fill-accent text-accent" aria-hidden /><span className="sr-only">Note : </span>{value.toFixed(1).replace(".", ",")}
      <span className={short ? "sr-only" : "text-muted"}>({count} avis)</span>
    </span>
  );
}

export function Empty({ title, text, href, cta }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-panel bg-surface px-6 py-12 sm:px-12 sm:py-16">
      <h2 className="text-[28px] leading-tight tracking-[-0.02em]">{title}</h2>
      <p className="max-w-[55ch] text-second">{text}</p>
      {href && <Link href={href} className="btn btn-main mt-2">{cta}</Link>}
    </div>
  );
}

const STATUS: Record<RequestStatus, [string, string]> = {
  pending: ["En attente", "bg-accent-soft text-accent-ink"], accepted: ["Acceptée", "bg-[#e3f2ea] text-[#0f5c36]"],
  refused: ["Refusée", "bg-[#fbeaea] text-[#9d1c1c]"], cancelled: ["Annulée", "bg-surface text-second"],
};
const Tag = ({ label, tone }: { label: string; tone: string }) => <span className={`inline-block rounded-md px-2.5 py-1 text-[14px] font-medium leading-tight ${tone}`}>{label}</span>;
export function StatusTag({ req }: { req: Parameters<typeof rentalPhase>[0] }) {
  const p = rentalPhase(req);
  const [label, tone] = p === "now" ? ["En location", STATUS.pending[1]] : p === "over" ? ["Terminée", STATUS.cancelled[1]] : STATUS[req.status];
  return <Tag label={label} tone={tone} />;
}
export function CarTag({ car }: { car: Pick<Car, "status" | "until"> }) {
  if (car.status === "sold") return <Tag label="Vendue" tone="bg-ink text-white" />;
  if (car.until) return <Tag label={`En location jusqu’au ${dateShort(car.until)}`} tone={STATUS.pending[1]} />;
  return car.status === "paused" ? <Tag label="En pause" tone={STATUS.cancelled[1]} /> : <Tag label="En ligne" tone={STATUS.accepted[1]} />;
}

export const FormError = ({ children }: { children?: string | null }) =>
  children ? (
    <p role="alert" className="flex items-start gap-2 rounded-control bg-[#fbeaea] px-3.5 py-3 font-medium text-[#9d1c1c]">
      <CircleAlert size={18} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden />{children}
    </p>
  ) : null;

/** Formulaire relié à une action serveur : garde la saisie en cas d'erreur et bloque le double envoi. */
export function ActionForm({ action, children, submit, pending: wait = "Un instant…", className = "", button = "btn btn-main w-full", confirm, done, reset }: {
  action: (f: FormData) => Promise<Result>; children?: React.ReactNode; submit: React.ReactNode; pending?: string; className?: string;
  button?: string; confirm?: string; done?: string; reset?: boolean;
}) {
  const [busy, start] = useTransition();
  const [state, set] = useState<Result>();
  const ref = useRef<HTMLFormElement>(null), ask = useRef<HTMLDialogElement>(null), agreed = useRef(false);
  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault();
      if (busy) return;
      if (confirm && !agreed.current) return ask.current?.showModal();
      agreed.current = false;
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
      {done && state?.ok && <p role="status" className="flex items-center gap-2 font-medium text-good"><Check size={18} aria-hidden />{done}</p>}
      {confirm && (
        <dialog ref={ask} aria-label="Confirmation" className="m-auto w-[min(26rem,calc(100vw-2.5rem))] rounded-panel bg-white p-6 text-ink">
          <p className="text-lg">{confirm}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className="btn btn-line" onClick={() => ask.current?.close()}>Garder</button>
            <button type="button" className="btn btn-ink" onClick={() => { agreed.current = true; ask.current?.close(); ref.current?.requestSubmit(); }}>Confirmer</button>
          </div>
        </dialog>
      )}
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
