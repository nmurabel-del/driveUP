import { Star } from "lucide-react";
import { dateFr } from "@/lib/format";
import type { Review } from "@/lib/types";

export function Reviews({ list, withCar }: { list: Review[]; withCar?: boolean }) {
  return (
    <ul className="divide-y divide-ligne">
      {list.map((r) => (
        <li key={r.id} className="py-5 first:pt-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <strong className="font-semibold">{r.author}</strong>
            <span role="img" aria-label={`${r.rating} sur 5`} className="flex">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={17} className={n <= r.rating ? "fill-priorite text-[#a87f00]" : "text-ligne"} aria-hidden />)}</span>
            <span className="text-[0.95rem] text-bitume">{withCar ? `${r.car_label}, ` : ""}{dateFr(r.created_at, { month: "long", year: "numeric" })}</span>
          </div>
          <p className="mt-1.5 max-w-[65ch]">{r.comment}</p>
        </li>
      ))}
    </ul>
  );
}
