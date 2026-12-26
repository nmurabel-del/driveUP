import type { Metadata } from "next";
import photos from "@/lib/seed-photos.json";

export const metadata: Metadata = { title: "À propos" };
type Credit = { src: string; source: string; page: string };
const QA = [
  ["Faut-il un compte pour louer ou acheter ?", "Non. Votre nom, un e-mail et un téléphone suffisent. Vous suivez votre demande grâce à un lien personnel."],
  ["Comment se passe le paiement ?", "Directement entre vous et le propriétaire, à la remise des clés, en espèces ou par Mobile Money. Drive Up n’encaisse rien et n’ajoute pas de frais."],
  ["Que se passe-t-il quand une voiture est louée ?", "Son annonce reste visible avec la date de retour prévue, et ses dates sont bloquées. Vous pouvez la réserver pour la suite. Une voiture vendue, elle, quitte les recherches."],
  ["Comment compte-t-on les jours de location ?", "Le jour du départ et celui du retour comptent. Du 10 au 12, vous payez trois jours."],
  ["Qui assure la voiture pendant la location ?", "Drive Up ne fournit pas d’assurance. Vérifiez avec le propriétaire que son contrat couvre la location avant de prendre le volant."],
  ["Que deviennent mes données ?", "Vos coordonnées ne sont vues que par la personne à qui vous écrivez. Les informations cachées dans vos photos, comme la position GPS, sont supprimées à l’envoi."],
];
export default function Page() {
  const credits = Object.values(photos as Record<string, Credit[]>).flat();
  return (
    <div className="wrap max-w-[820px] pt-10">
      <h1 className="title-page">À propos de Drive Up</h1>
      <p className="mt-4 text-xl">Drive Up met en relation ceux qui ont une voiture et ceux qui en cherchent une, pour un jour ou pour de bon, partout au Congo. Le site a été réalisé dans le cadre d’un projet d’école.</p>
      <div className="mt-10 divide-y divide-line border-y border-line">
        {QA.map(([q, a]) => <details key={q} className="py-5"><summary className="text-xl font-medium">{q}</summary><p className="mt-2 max-w-[65ch] text-second">{a}</p></details>)}
      </div>
      {credits.length > 0 && <section className="mt-12"><h2 className="mb-4 text-2xl">Photos de démonstration</h2>
        <p className="mb-3 text-second">Elles viennent d’Unsplash et de Pexels, dont les licences permettent un usage gratuit. Design réalisé avec le skill <a className="link" href="https://github.com/heydamir/unslop">unslop</a> de Damir Sokolovsky.</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px]">{credits.map((c) => <li key={c.src}><a className="link" href={c.page} rel="noreferrer">{c.src.split("/").pop()!.slice(0, -5)}, {c.source}</a></li>)}</ul></section>}
    </div>
  );
}
