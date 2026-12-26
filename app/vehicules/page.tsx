import type { Metadata } from "next";
import Link from "next/link";
import { CarCard } from "@/components/car-card";
import { Filters } from "@/components/filters";
import { Empty } from "@/components/ui";
import { rentalDays, today } from "@/lib/format";
import { PER_PAGE, parseSearch, searchCars, type Search } from "@/lib/queries";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  const f = parseSearch(await searchParams);
  return { title: `Voitures ${f.mode === "louer" ? "à louer" : "à vendre"}${f.ville ? ` à ${f.ville}` : ""}` };
}

export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const f = parseSearch(sp);
  const { cars, total } = searchCars(f);
  const pages = Math.ceil(total / PER_PAGE);
  const dates = f.du && f.au ? `&du=${f.du}&au=${f.au}` : "";
  const pageHref = (n: number) => {
    const p = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => typeof e[1] === "string"));
    p.set("page", String(n));
    return `/vehicules?${p}`;
  };
  return (
    <Filters f={f} total={total} today={today()}>
      {cars.length ? (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {cars.map((c, i) => <CarCard key={c.id} car={c} mode={f.mode} eager={i < 3} query={`?mode=${f.mode}${dates}`} days={dates ? rentalDays(f.du!, f.au!) : undefined} />)}
        </div>
      ) : (
        <Empty title="Aucune voiture ne correspond" text="Essayez une autre ville, des dates différentes ou moins de filtres." href={`/vehicules?mode=${f.mode}`} cta="Repartir de zéro" />
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-4">
          {f.page > 1 && <Link className="btn btn-line" href={pageHref(f.page - 1)}>Page précédente</Link>}
          <span className="text-second">Page {f.page} sur {pages}</span>
          {f.page < pages && <Link className="btn btn-line" href={pageHref(f.page + 1)}>Page suivante</Link>}
        </nav>
      )}
    </Filters>
  );
}
