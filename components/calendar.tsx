"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, dateFr } from "@/lib/format";

type Range = { start: string; end: string };
/** Calendrier de location : un toucher pour le départ, un autre pour le retour. Les jours pris sont barrés. */
export function Calendar({ today, busy, start, end, onChange }: { today: string; busy: Range[]; start: string; end: string; onChange: (s: string, e: string) => void }) {
  const [month, setMonth] = useState((start || today).slice(0, 7));
  const max = addDays(today, 365);
  const taken = (d: string) => busy.some((b) => d >= b.start && d <= b.end);
  const first = `${month}-01`;
  const [y, m] = month.split("-").map(Number);
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const offset = (new Date(first + "T00:00:00Z").getUTCDay() + 6) % 7;
  const shift = (n: number) => setMonth(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7));

  const choose = (d: string) => {
    // Nouveau départ si rien n'est choisi, si la période est complète, ou si elle traverserait une réservation.
    if (!start || end || d < start || busy.some((b) => b.start > start && b.start <= d)) onChange(d, "");
    else onChange(start, d);
  };
  const nav = "grid size-10 place-items-center rounded-full hover:bg-surface disabled:opacity-30";
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className={nav} aria-label="Mois précédent" disabled={month <= today.slice(0, 7)} onClick={() => shift(-1)}><ChevronLeft size={20} /></button>
        <span className="font-medium first-letter:uppercase" aria-live="polite">{dateFr(first, { month: "long", year: "numeric" })}</span>
        <button type="button" className={nav} aria-label="Mois suivant" disabled={month >= max.slice(0, 7)} onClick={() => shift(1)}><ChevronRight size={20} /></button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <span key={i} aria-hidden className="pb-1 text-[14px] text-second">{d}</span>)}
        {Array.from({ length }, (_, i) => {
          const d = addDays(first, i), off = d < today || d > max || taken(d);
          const edge = d === start || d === end, inside = !!end && d > start && d < end;
          return (
            <button key={d} type="button" disabled={off} onClick={() => choose(d)} style={i ? undefined : { gridColumnStart: offset + 1 }}
              aria-pressed={edge || inside} aria-label={`${dateFr(d, { weekday: "long", day: "numeric", month: "long" })}${taken(d) ? ", déjà réservé" : ""}`}
              className={`h-11 font-medium tabular-nums ${edge ? "bg-accent text-ink" : inside ? "bg-accent-soft" : off ? (taken(d) ? "text-[#8c857f] line-through" : "text-[#b0a9a3]") : "rounded-lg hover:bg-surface"}
                ${d === start ? "rounded-l-lg" : ""} ${d === end || (d === start && !end) ? "rounded-r-lg" : ""}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
