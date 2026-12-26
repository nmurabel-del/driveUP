"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { CarImage, type CardCar } from "./car-card";
import { FavButton } from "./favorites";

export function Gallery({ car }: { car: CardCar & { id: number } }) {
  const [i, setI] = useState(0);
  const full = useRef<HTMLDialogElement>(null);
  const n = car.photos.length;
  const move = (d: number) => setI((x) => (x + d + n) % n);
  const arrow = "absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow hover:bg-surface";
  const arrows = n > 1 && (
    <>
      <button type="button" className={`${arrow} left-3`} aria-label="Photo précédente" onClick={() => move(-1)}><ChevronLeft /></button>
      <button type="button" className={`${arrow} right-3`} aria-label="Photo suivante" onClick={() => move(1)}><ChevronRight /></button>
    </>
  );
  return (
    <div>
      <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-surface">
        {n ? <button type="button" className="block h-full w-full cursor-zoom-in" aria-label="Agrandir la photo" onClick={() => full.current?.showModal()}><CarImage car={car} src={car.photos[i]} eager /></button> : <CarImage car={car} />}
        {arrows}
        {n > 1 && <span className="absolute bottom-3 right-3 rounded-md bg-ink/80 px-2.5 py-1 text-[14px] font-medium text-white">{i + 1} sur {n}</span>}
        <FavButton id={car.id} label={`${car.brand} ${car.model}`} className="absolute right-3 top-3" />
      </div>
      {n > 1 && (
        <div className="no-bar mt-3 flex gap-2.5 overflow-x-auto p-1">
          {car.photos.map((p, k) => (
            <button key={p} type="button" aria-label={`Photo ${k + 1}`} aria-pressed={k === i} onClick={() => setI(k)}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ${k === i ? "ring-[3px] ring-accent" : "opacity-75 hover:opacity-100"}`}><CarImage car={car} src={p} /></button>
          ))}
        </div>
      )}
      {n > 0 && (
        <dialog ref={full} aria-label="Photo en grand" onKeyDown={(e) => { if (n > 1 && e.key === "ArrowLeft") move(-1); if (n > 1 && e.key === "ArrowRight") move(1); }}
          className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0">
          <CarImage car={car} src={car.photos[i]} className="!object-contain" />
          {arrows}
          <button type="button" autoFocus aria-label="Fermer" onClick={() => full.current?.close()} className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-white"><X /></button>
        </dialog>
      )}
    </div>
  );
}
