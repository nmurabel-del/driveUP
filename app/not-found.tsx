import { Empty } from "@/components/ui";
export default function NotFound() {
  return <div className="wrap pt-10"><Empty title="Cette page n’existe pas ou plus" text="L’annonce a peut-être été retirée, ou l’adresse est incomplète." href="/vehicules" cta="Voir les voitures" /></div>;
}
