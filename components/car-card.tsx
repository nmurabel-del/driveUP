import Link from "next/link";
import { CarFront } from "lucide-react";
import type { Car } from "@/lib/types";
import type { Mode } from "@/lib/constants";
import { fcfa, num, plural } from "@/lib/format";
import { FavButton } from "./favorites";
import { CarTag, Price, Rating } from "./ui";

export type CardCar = Pick<Car, "brand" | "model" | "version" | "year" | "km" | "fuel" | "gearbox" | "body" | "color" | "city" |
  "rent_price" | "sale_price" | "photos" | "rating" | "reviews"> & Partial<Pick<Car, "status" | "until">>;

export function CarImage({ car, src = car.photos[0], eager, className = "" }: { car: CardCar; src?: string; eager?: boolean; className?: string }) {
  if (src) // Déjà redimensionnée et convertie en WebP à l'envoi.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${car.brand} ${car.model} ${car.color.toLowerCase()}`} loading={eager ? "eager" : "lazy"} className={`h-full w-full object-cover ${className}`} />;
  return <span className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface text-muted"><CarFront size={28} strokeWidth={1.5} aria-hidden /><span className="px-1 text-center text-[13px]">Pas de photo</span></span>;
}

export function CarCard({ car, mode, query = "", days, preview, eager, large }: { car: CardCar & { id?: number }; mode?: Mode; query?: string; days?: number; preview?: boolean; eager?: boolean; large?: boolean }) {
  const name = `${car.brand} ${car.model}`;
  const rent = car.rent_price != null && mode !== "acheter", sale = car.sale_price != null && mode !== "louer";
  return (
    <article className={`group relative flex flex-col ${large ? "h-full" : ""}`}>
      <div className={`relative overflow-hidden rounded-card bg-surface ${large ? "aspect-[3/2] lg:aspect-auto lg:min-h-0 lg:flex-1 lg:basis-0" : "aspect-[3/2]"}`}>
        <CarImage car={car} eager={eager} className="transition-transform duration-500 ease-road group-hover:scale-[1.02] motion-reduce:transform-none" />
      </div>
      {/* Avec des dates choisies, seules les voitures libres sont listées : l'étiquette n'a plus d'intérêt */}
      {!preview && (car.status === "sold" || (car.until && !days && rent)) && <span className="absolute left-3 top-3 z-10"><CarTag car={{ status: car.status!, until: car.until! }} /></span>}
      {!preview && <FavButton id={car.id!} label={name} className="absolute right-3 top-3 z-10" />}
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className={`min-w-0 truncate tracking-[-0.01em] ${large ? "text-2xl" : "text-lg"}`}>
          {preview ? name : <Link href={`/vehicules/${car.id}${query}`} className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent-ink">{name}</Link>}
        </h3>
        <Rating value={car.rating} count={car.reviews} short />
      </div>
      <p className="truncate text-[15px] text-muted">{car.city}, {car.year}, {num(car.km)} km, {car.fuel.toLowerCase()}</p>
      <p className="mt-2 flex flex-wrap gap-x-4">
        {rent && <Price mode="louer" value={car.rent_price!} />}{sale && <Price mode="acheter" value={car.sale_price!} />}
        {days && car.rent_price ? <span className="num text-second">{fcfa(days * car.rent_price)} pour {plural(days, "jour")}</span> : null}
      </p>
    </article>
  );
}
