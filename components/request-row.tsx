import Link from "next/link";
import { dateShort, euro } from "@/lib/format";
import type { ReqRow } from "@/lib/types";
import { CarImage } from "./car-card";
import { StatusTag } from "./ui";

export function RequestRow({ r, href, by }: { r: ReqRow; href: string; by?: string }) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-4 rounded-xl p-3 hover:bg-brume sm:gap-5">
        <span className="h-[4.5rem] w-[6.75rem] shrink-0 overflow-hidden rounded-lg"><CarImage car={r.car} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-sign text-xl font-bold leading-tight">{r.car.brand} {r.car.model}</span>
          <span className="block text-bitume">{by && `${by}, `}{r.type === "rent" ? (r.start_date === r.end_date ? `le ${dateShort(r.start_date!)}` : `du ${dateShort(r.start_date!)} au ${dateShort(r.end_date!)}`) : r.visit_date ? `visite le ${dateShort(r.visit_date)}` : "visite à convenir"}</span>
          <span className="block font-medium">{r.type === "rent" ? "Location" : "Achat"}, {euro(r.total)}</span>
        </span>
        <span className="flex flex-col items-end gap-2"><StatusTag status={r.status} />
          {r.unread > 0 && <span className="rounded-md bg-autoroute px-2 py-0.5 text-[0.9rem] font-semibold text-white">{r.unread} non lu{r.unread > 1 && "s"}</span>}</span>
      </Link>
    </li>
  );
}
