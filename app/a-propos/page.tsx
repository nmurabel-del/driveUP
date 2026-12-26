import type { Metadata } from "next";
import photos from "@/lib/seed-photos.json";

export const metadata: Metadata = { title: "À propos" };
type Credit = { src: string; author: string; license: string; page: string; label: string };
const QA = [
  ["Faut-il un compte pour louer ou acheter ?", "Non. Votre nom, un e-mail et un téléphone suffisent. Vous suivez votre demande grâce à un lien personnel."],
  ["Comment se passe le paiement ?", "Directement entre vous et le propriétaire, à la remise des clés. Drive Up n’encaisse rien et n’ajoute pas de frais."],
  ["Comment compte-t-on les jours de location ?", "Le jour du départ et celui du retour comptent. Du 10 au 12, vous payez trois jours."],
  ["Qui assure la voiture pendant la location ?", "Drive Up ne fournit pas d’assurance. Vérifiez avec le propriétaire que son contrat couvre la location avant de prendre le volant."],
  ["Que deviennent mes données ?", "Vos coordonnées ne sont vues que par la personne à qui vous écrivez. Les informations cachées dans vos photos, comme la position GPS, sont supprimées à l’envoi."],
];
export default function Page() {
  const credits = Object.values(photos as Record<string, Credit[]>).flat();
  return (
    <div className="wrap max-w-[820px] pt-10">
      <h1 className="text-[clamp(2.1rem,4.5vw,3rem)]">À propos de Drive Up</h1>
      <p className="mt-4 text-xl">Drive Up met en relation ceux qui ont une voiture et ceux qui en cherchent une, pour un jour ou pour de bon. Le site a été réalisé dans le cadre d’un projet d’école.</p>
      <div className="mt-10 divide-y divide-ligne border-y border-ligne">
        {QA.map(([q, a]) => <details key={q} className="py-5"><summary className="font-sign text-xl font-bold">{q}</summary><p className="mt-2 max-w-[65ch] text-bitume">{a}</p></details>)}
      </div>
      {credits.length > 0 && <section className="mt-12"><h2 className="mb-4 text-2xl">Crédits des photos de démonstration</h2>
        <ul className="space-y-1.5 text-bitume">{credits.map((c) => <li key={c.src}><a className="underline underline-offset-4" href={c.page} rel="noreferrer">{c.label}</a> par {c.author}, {c.license}</li>)}</ul></section>}
    </div>
  );
}
