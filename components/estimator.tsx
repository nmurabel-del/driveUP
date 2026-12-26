"use client";
import Link from "next/link";
import { useState } from "react";
import { euro } from "@/lib/format";

export function Estimator() {
  const [price, setPrice] = useState(40);
  const [days, setDays] = useState(6);
  const fill = (v: number, min: number, max: number) => ({ "--fill": `${((v - min) / (max - min)) * 100}%` }) as React.CSSProperties;
  return (
    <section className="wrap mt-24">
      <div className="sign grid gap-10 px-7 py-10 sm:px-14 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <h2 className="max-w-[16ch] text-[clamp(2rem,4.4vw,3.25rem)]">Votre voiture reste au parking ? Louez-la</h2>
          <p className="mt-4 max-w-[48ch] text-lg">Vous fixez le prix, vous acceptez ou refusez chaque demande. Vous pouvez aussi la mettre en vente, ou proposer les deux.</p>
          <Link href="/deposer" className="btn mt-7 bg-priorite text-ink hover:bg-white">Déposer une annonce</Link>
        </div>
        <div className="relative rounded-2xl bg-white p-6 text-ink sm:p-8">
          <output className="block" aria-live="polite">
            <span className="text-bitume">Vous pourriez toucher</span>
            <span className="block font-sign text-[3.25rem] font-bold leading-tight text-mode">{euro(price * days)}</span>
            <span className="text-bitume">par mois, avant assurance et entretien</span>
          </output>
          <label className="mt-7 block font-semibold">
            <span className="flex justify-between">Prix par jour<span>{euro(price)}</span></span>
            <input type="range" min={15} max={150} step={1} value={price} onChange={(e) => setPrice(+e.target.value)} className="slider" style={fill(price, 15, 150)} />
          </label>
          <label className="mt-6 block font-semibold">
            <span className="flex justify-between">Jours loués par mois<span>{days}</span></span>
            <input type="range" min={1} max={30} value={days} onChange={(e) => setDays(+e.target.value)} className="slider" style={fill(days, 1, 30)} />
          </label>
        </div>
      </div>
    </section>
  );
}
