"use client";
import { useState } from "react";
import { createRequest } from "@/lib/actions";
import type { Mode } from "@/lib/constants";
import { addDays, dateShort, euro, plural, rentalDays } from "@/lib/format";
import { Calendar } from "./calendar";
import { ActionForm, ContactFields, Price } from "./ui";

type Props = {
  car: { id: number; rent_price: number | null; sale_price: number | null; deposit: number | null };
  busy: { start: string; end: string }[]; today: string; initial: { mode: Mode; du?: string; au?: string };
  user: { name: string; email: string; phone: string } | null;
};

export function Booking({ car, busy, today, initial, user }: Props) {
  const [mode, setMode] = useState<Mode>(initial.mode);
  const okDates = initial.du && initial.au && !busy.some((b) => b.start <= initial.au! && b.end >= initial.du!);
  const [start, setStart] = useState(okDates ? initial.du! : "");
  const [end, setEnd] = useState(okDates ? initial.au! : "");
  const both = car.rent_price != null && car.sale_price != null;
  const days = start ? rentalDays(start, end || start) : 0;

  return (
    <section id="reserver" data-mode={mode} aria-label={mode === "louer" ? "Réserver" : "Acheter"} className="scroll-mt-24 overflow-hidden rounded-2xl border-2 border-mode bg-white">
      {both && (
        <div className="grid grid-cols-2 bg-brume p-1.5">
          {(["louer", "acheter"] as const).map((m) => (
            <button key={m} type="button" data-mode={m} aria-pressed={mode === m} onClick={() => setMode(m)}
              className={`min-h-11 rounded-[10px] font-semibold ${mode === m ? "bg-mode text-white" : "text-bitume hover:text-ink"}`}>{m === "louer" ? "Louer" : "Acheter"}</button>
          ))}
        </div>
      )}
      <div className="p-5 sm:p-6">
        {mode === "louer" ? (
          <>
            <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-2xl">Vos dates</h2><Price mode="louer" value={car.rent_price!} className="text-2xl" /></div>
            <Calendar today={today} busy={busy} start={start} end={end} onChange={(s, e) => { setStart(s); setEnd(e); }} />
            <p className="mt-3 text-bitume" aria-live="polite">
              {!start ? "Touchez votre jour de départ, puis celui du retour."
                : end ? <>Du {dateShort(start)} au {dateShort(end)}.</> : <>Départ le {dateShort(start)}. Touchez le jour du retour, ou continuez pour une seule journée.</>}
            </p>
            {start && (
              <>
                <dl className="mt-4 space-y-2 border-t border-ligne pt-4">
                  <div className="flex justify-between"><dt>{euro(car.rent_price!)} × {plural(days, "jour")}</dt><dd>{euro(days * car.rent_price!)}</dd></div>
                  {!!car.deposit && <div className="flex justify-between text-bitume"><dt>Caution, rendue au retour</dt><dd>{euro(car.deposit)}</dd></div>}
                  <div className="flex justify-between font-sign text-2xl font-bold"><dt>À payer</dt><dd>{euro(days * car.rent_price!)}</dd></div>
                </dl>
                <ActionForm key="rent" action={createRequest} submit="Demander à réserver" pending="Envoi de votre demande…" className="mt-5 space-y-4">
                  <input type="hidden" name="car_id" value={car.id} /><input type="hidden" name="type" value="rent" />
                  <input type="hidden" name="start" value={start} /><input type="hidden" name="end" value={end || start} />
                  <ContactFields user={user} />
                  <label className="block"><span className="label">Message au propriétaire (facultatif)</span><textarea name="message" rows={3} maxLength={1500} className="field" placeholder="Heure souhaitée, trajet prévu…" /></label>
                </ActionForm>
              </>
            )}
            <p className="hint mt-4">Vous ne payez rien maintenant. Aucun compte à créer.</p>
          </>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-2xl">Voir et essayer</h2><Price mode="acheter" value={car.sale_price!} className="text-2xl" /></div>
            <ActionForm key="buy" action={createRequest} submit="Demander une visite" pending="Envoi de votre demande…" className="space-y-4">
              <input type="hidden" name="car_id" value={car.id} /><input type="hidden" name="type" value="buy" />
              <div className="grid grid-cols-2 gap-3">
                <label className="min-w-0"><span className="label">Jour de visite</span><input type="date" name="visit" min={today} max={addDays(today, 90)} className="field" /></label>
                <label className="min-w-0"><span className="label">Votre offre</span><input type="number" name="offer" min={100} inputMode="numeric" placeholder={`${car.sale_price}`} className="field" /></label>
              </div>
              <p className="hint">Laissez l’offre vide pour acheter au prix affiché.</p>
              <ContactFields user={user} />
              <label className="block"><span className="label">Message au vendeur (facultatif)</span><textarea name="message" rows={3} maxLength={1500} className="field" placeholder="Vos questions sur le véhicule…" /></label>
            </ActionForm>
            <p className="hint mt-4">Cette demande ne vous engage pas. Aucun compte à créer.</p>
          </>
        )}
      </div>
    </section>
  );
}
