import type { Metadata } from "next";
import { FavoritesList } from "@/components/favorites";

export const metadata: Metadata = { title: "Mes favoris" };
export default function Page() {
  return <div className="wrap pt-9"><h1 className="mb-8 text-[clamp(2.1rem,4.5vw,3rem)]">Mes favoris</h1><FavoritesList /></div>;
}
