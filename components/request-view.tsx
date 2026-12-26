import Link from "next/link";
import { answerRequest, leaveReview, sendMessage } from "@/lib/actions";
import { dateFr, dateTimeFr, euro, plural, rentalDays, today } from "@/lib/format";
import { hasReview, markSeen, messagesOf } from "@/lib/queries";
import type { ReqRow } from "@/lib/types";
import { CarImage } from "./car-card";
import { ActionForm, StatusTag } from "./ui";

/** Une même page pour les deux parties : le client (via son lien) et le propriétaire (via son compte). */
export function RequestView({ req, side, owner, children }: { req: ReqRow; side: "client" | "owner"; owner: { name: string; phone: string; email: string }; children?: React.ReactNode }) {
  const messages = messagesOf(req.id);
  markSeen(req.id, side);
  const rent = req.type === "rent", T = today();
  const other = side === "client" ? owner : req;
  const who = <><input type="hidden" name={side === "client" ? "token" : "request_id"} value={side === "client" ? req.token : req.id} /></>;
  const started = rent && req.start_date! <= T;
  const canCancel = side === "client" ? req.status === "pending" || (req.status === "accepted" && !started) : req.status === "accepted" && !started;
  const canReview = side === "client" && req.status === "accepted" && (req.end_date ?? req.visit_date ?? req.created_at.slice(0, 10)) <= T && !hasReview(req.id);
  const next = {
    pending: side === "client" ? `${owner.name} doit encore répondre. Vous pouvez lui écrire en attendant.` : `${req.name} attend votre réponse.`,
    accepted: rent ? "Convenez ensemble de l’heure et du lieu de remise des clés." : "Convenez ensemble de l’heure et du lieu de la visite.",
    refused: side === "client" ? "D’autres voitures sont disponibles près de chez vous." : "Vous avez refusé cette demande.",
    cancelled: "Cette demande a été annulée.",
  }[req.status];

  return (
    <div data-mode={rent ? "louer" : "acheter"} className="wrap max-w-[1060px] pt-8">
      {children}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-[clamp(1.9rem,4vw,2.6rem)]">{rent ? "Location" : "Achat"} {req.car.brand} {req.car.model}</h1><StatusTag status={req.status} />
      </div>
      <p className="mt-2 text-lg text-bitume">{next}</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_21rem]">
        <section aria-label="Messages" className="flex min-w-0 flex-col rounded-2xl border border-ligne">
          <h2 className="border-b border-ligne px-5 py-4 text-xl">Échanges avec {other.name}</h2>
          <ul className="flex flex-1 flex-col justify-end gap-3 p-5">
            {!messages.length && <li className="my-auto py-8 text-bitume">Aucun message pour l’instant.</li>}
            {messages.map((m) => (
              <li key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-3 ${m.sender === side ? "self-end rounded-br-sm bg-mode text-white" : "self-start rounded-bl-sm bg-brume"}`}>
                <p className="whitespace-pre-line break-words">{m.body}</p>
                <p className={`mt-1 text-[0.875rem] ${m.sender === side ? "text-white/85" : "text-bitume"}`}>{dateTimeFr(m.created_at)}</p>
              </li>
            ))}
          </ul>
          <ActionForm action={sendMessage} submit="Envoyer" pending="Envoi…" reset button="btn btn-main sm:self-end" className="flex flex-col gap-3 border-t border-ligne p-4">
            {who}<label><span className="sr-only">Votre message</span><textarea name="body" rows={2} required maxLength={1500} className="field" placeholder={`Écrire à ${other.name}`} /></label>
          </ActionForm>
        </section>

        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl bg-brume">
            <Link href={`/vehicules/${req.car_id}`} className="block aspect-[3/2]"><CarImage car={req.car} eager /></Link>
            <dl className="space-y-3 p-5">
              {rent ? <>
                <Line k="Départ" v={dateFr(req.start_date!)} /><Line k="Retour" v={dateFr(req.end_date!)} />
                <Line k="Durée" v={plural(rentalDays(req.start_date!, req.end_date!), "jour")} /><Line k="Total" v={euro(req.total)} strong />
                {!!req.car.deposit && <Line k="Caution" v={euro(req.car.deposit)} />}
              </> : <>
                <Line k="Visite" v={req.visit_date ? dateFr(req.visit_date) : "À convenir"} />
                {req.car.sale_price != null && <Line k="Prix affiché" v={euro(req.car.sale_price)} />}<Line k="Offre" v={euro(req.total)} strong />
              </>}
              <Line k="Ville" v={req.car.city} /><Line k="Référence" v={req.ref} />
            </dl>
          </div>
          {side === "owner" && req.status === "pending" && (
            <div className="grid grid-cols-2 gap-3">
              <ActionForm action={answerRequest} submit="Accepter" className="space-y-3">{who}<input type="hidden" name="to" value="accepted" /></ActionForm>
              <ActionForm action={answerRequest} submit="Refuser" button="btn btn-stop w-full" confirm="Refuser cette demande ?" className="space-y-3">{who}<input type="hidden" name="to" value="refused" /></ActionForm>
            </div>
          )}
          {(side === "owner" || req.status === "accepted") && (
            <div><h2 className="mb-2 text-xl">Contacter {other.name}</h2>
              <p><a className="font-medium text-mode underline underline-offset-4" href={`tel:${other.phone.replace(/[^\d+]/g, "")}`}>{other.phone}</a></p>
              <p className="break-all"><a className="font-medium text-mode underline underline-offset-4" href={`mailto:${other.email}`}>{other.email}</a></p></div>
          )}
          {canReview && (
            <ActionForm action={leaveReview} submit="Publier mon avis" className="space-y-4 rounded-2xl border border-ligne p-5">
              {who}<h2 className="text-xl">Comment ça s’est passé ?</h2>
              <label className="block"><span className="label">Note</span><select name="rating" className="field" defaultValue="5">{["5, excellent", "4, très bien", "3, correct", "2, décevant", "1, à éviter"].map((l) => <option key={l} value={l[0]}>{l}</option>)}</select></label>
              <label className="block"><span className="label">Commentaire</span><textarea name="comment" rows={3} required maxLength={800} className="field" /></label>
            </ActionForm>
          )}
          {req.status === "refused" && side === "client" && <Link className="btn btn-main w-full" href={`/vehicules?mode=${rent ? `louer&du=${req.start_date}&au=${req.end_date}` : "acheter"}`}>Voir d’autres voitures</Link>}
          {canCancel && <ActionForm action={answerRequest} submit={side === "client" ? "Annuler ma demande" : "Annuler la réservation"} button="btn btn-stop w-full" confirm="Annuler cette demande ? Cette action est définitive." className="space-y-3">{who}<input type="hidden" name="to" value="cancelled" /></ActionForm>}
        </div>
      </div>
    </div>
  );
}
const Line = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => (
  <div className="flex items-baseline justify-between gap-4"><dt className="text-bitume">{k}</dt><dd className={strong ? "font-sign text-2xl font-bold" : "text-right font-medium"}>{v}</dd></div>
);
