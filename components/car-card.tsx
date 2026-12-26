import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Car } from "@/lib/types";
import { BODIES, type Mode } from "@/lib/constants";
import { euro, num, plural } from "@/lib/format";
import { CarArt } from "./car-art";
import { FavButton } from "./favorites";
import { Price, Rating } from "./ui";

export type CardCar = Pick<Car, "brand" | "model" | "version" | "year" | "km" | "fuel" | "gearbox" | "body" | "color" | "city" |
  "rent_price" | "sale_price" | "photos" | "rating" | "reviews">;

/** Photo de l'annonce, ou la silhouette du véhicule dans sa couleur quand il n'y en a pas. */
export function CarImage({ car, src = car.photos[0], eager, className = "" }: { car: CardCar; src?: string; eager?: boolean; className?: string }) {
  if (src) // Déjà redimensionnée et convertie en WebP à l'envoi.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${car.brand} ${car.model} ${car.color.toLowerCase()}`} loading={eager ? "eager" : "lazy"} className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`flex h-full w-full items-end bg-[linear-gradient(#e3eaf3_66%,#c5cfdb_66%)] ${className}`}>
      <CarArt body={car.body} color={car.color} title={`Illustration : ${BODIES[car.body]}, ${car.color.toLowerCase()}`} className="mx-auto mb-[13%] w-[88%] max-w-xl" />
    </div>
  );
}

export function CarCard({ car, mode, query = "", days, preview, eager }: { car: CardCar & { id?: number }; mode?: Mode; query?: string; days?: number; preview?: boolean; eager?: boolean }) {
  const name = `${car.brand} ${car.model}`;
  const title = preview ? name : (
    <Link href={`/vehicules/${car.id}${query}`} className="rounded after:absolute after:inset-0 after:content-['']">{name}</Link>
  );
  const rent = car.rent_price != null && mode !== "acheter", sale = car.sale_price != null && mode !== "louer";
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-brume">
        <CarImage car={car} eager={eager} className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" />
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5 text-xl">
          {rent && <Price mode="louer" value={car.rent_price!} />}
          {sale && <Price mode="acheter" value={car.sale_price!} />}
        </div>
      </div>
      {!preview && <FavButton id={car.id!} label={name} className="absolute right-3 top-3 z-10" />}
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <h3 className="text-[1.375rem]">{title}</h3>
        <Rating value={car.rating} count={car.reviews} />
      </div>
      {car.version && <p className="truncate text-bitume">{car.version}</p>}
      <p className="mt-1">{car.year}, {num(car.km)} km, {car.fuel.toLowerCase()}, {car.gearbox.toLowerCase()}</p>
      <p className="mt-1 flex items-center gap-1.5 text-bitume"><MapPin size={16} aria-hidden />{car.city}</p>
      {days && car.rent_price ? <p className="mt-1.5 font-semibold">{euro(days * car.rent_price)} pour {plural(days, "jour")}</p> : null}
    </article>
  );
}
