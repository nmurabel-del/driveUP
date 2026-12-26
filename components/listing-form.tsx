"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, ImagePlus, Star, Trash2 } from "lucide-react";
import { saveCar } from "@/lib/actions";
import { BODIES, BRANDS, CITIES, COLORS, FEATURES, FUELS, GEARBOXES, MAX_PHOTOS, type BodyType } from "@/lib/constants";
import type { Car } from "@/lib/types";
import { CarArt, colorHex } from "./car-art";
import { CarCard } from "./car-card";
import { ContactFields, Field, FormError } from "./ui";

type Photo = { key: string; url: string; file?: File };
const STEPS = ["Votre voiture", "Louer ou vendre", "Photos et description", "Vos coordonnées"];

/** Réduit la photo dans le navigateur : envoi rapide même en 4G. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name, { type: "image/jpeg" }) : file;
  } catch { return file; } // format inconnu du navigateur : le serveur tranchera
}

export function ListingForm({ car, logged, city }: { car?: Car; logged: boolean; city?: string }) {
  const steps = logged ? STEPS.slice(0, 3) : STEPS;
  const [step, setStep] = useState(0);
  const [v, setV] = useState({
    brand: car?.brand ?? "", model: car?.model ?? "", version: car?.version ?? "", year: String(car?.year ?? ""), km: String(car?.km ?? ""),
    fuel: car?.fuel ?? "", gearbox: car?.gearbox ?? "Manuelle", body: (car?.body ?? "") as BodyType | "", color: car?.color ?? "Gris",
    seats: String(car?.seats ?? 5), doors: String(car?.doors ?? 5), power: String(car?.power ?? ""), city: car?.city ?? city ?? "",
    rent: car ? car.rent_price != null : true, sale: car?.sale_price != null, rent_price: String(car?.rent_price ?? ""), deposit: String(car?.deposit ?? "500"),
    sale_price: String(car?.sale_price ?? ""), description: car?.description ?? "", kind: "particulier",
  });
  const [photos, setPhotos] = useState<Photo[]>(car?.photos.map((url) => ({ key: url, url })) ?? []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const form = useRef<HTMLFormElement>(null), top = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) { top.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); } moved.current = true; }, [step]);

  const set = (k: keyof typeof v, x: string | boolean) => setV((o) => ({ ...o, [k]: x }));
  const bind = (k: keyof typeof v) => ({ name: k, value: v[k] as string, onChange: (e: { target: { value: string } }) => set(k, e.target.value) });

  const addPhotos = async (list: FileList | null) => {
    if (!list) return;
    const room = MAX_PHOTOS - photos.length, files = [...list].slice(0, room);
    setError(list.length > room ? `${MAX_PHOTOS} photos maximum : les premières ont été gardées.` : null);
    setLoading(true);
    const next: Photo[] = [];
    for (const f of files) { const file = await shrink(f); next.push({ key: crypto.randomUUID(), url: URL.createObjectURL(file), file }); }
    setPhotos((p) => [...p, ...next]);
    setLoading(false);
  };

  /** Vérifie l'étape affichée avec la validation native du navigateur. */
  const valid = () => {
    if (step === 1 && !v.rent && !v.sale) { setError("Choisissez au moins une option : louer ou vendre."); return false; }
    const bad = form.current?.querySelector<HTMLInputElement>(`[data-step="${step}"] :invalid:not(fieldset)`);
    bad?.reportValidity();
    return !bad;
  };
  const submit = () => {
    if (busy || loading || !valid()) return;
    setError(null);
    if (step < steps.length - 1) return setStep(step + 1);
    const fd = new FormData(form.current!);
    for (const p of photos) { fd.append("photos", p.file ? "new" : p.url); if (p.file) fd.append("files", p.file); }
    start(async () => {
      try { const r = await saveCar(fd); if (r?.error) setError(r.error); }
      catch (e) { if (String((e as { digest?: string }).digest).startsWith("NEXT_")) throw e; setError("L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez : votre saisie est conservée."); }
    });
  };

  const box = (i: number) => ({ "data-step": i, hidden: step !== i, className: step === i ? "space-y-7" : "" });
  const chips = (k: "fuel" | "gearbox" | "body" | "color" | "kind", title: string, opts: [string, React.ReactNode][], cls = "flex flex-wrap gap-2") => (
    <fieldset><legend className="label">{title}</legend><div className={cls}>
      {opts.map(([x, l]) => <label key={x} className="choice"><input type="radio" name={k} value={x} required checked={v[k] === x} onChange={() => { set(k, x); if (x === "Électrique") set("gearbox", "Automatique"); }} />{l}</label>)}
    </div></fieldset>
  );
  const n = (s: string) => Number(s) || 0;

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_21rem]">
      <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="min-w-0">
        {car && <input type="hidden" name="id" value={car.id} />}
        <div className="mb-8">
          <p className="text-bitume">Étape {step + 1} sur {steps.length}</p>
          <h2 ref={top} tabIndex={-1} className="mt-1 text-3xl outline-none focus-visible:shadow-none">{steps[step]}</h2>
          <div aria-hidden className="mt-4 flex gap-1.5">{steps.map((s, i) => <span key={s} className={`h-2 flex-1 rounded-sm transition-colors ${i <= step ? "bg-mode" : "bg-ligne"}`} />)}</div>
        </div>

        <div {...box(0)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Marque" list="marques" required maxLength={40} placeholder="Renault" autoComplete="off" {...bind("brand")} />
            <datalist id="marques">{BRANDS.map((b) => <option key={b} value={b} />)}</datalist>
            <Field label="Modèle" required maxLength={40} placeholder="Clio" autoComplete="off" {...bind("model")} />
          </div>
          {chips("body", "Type de véhicule", Object.entries(BODIES).map(([k, l]) => [k, <span key={k} className="w-full py-2 text-center"><CarArt body={k as BodyType} color={v.color} className="w-full" />{l}</span>]), "grid grid-cols-2 gap-2 sm:grid-cols-3")}
          {chips("color", "Couleur", COLORS.map((c) => [c, <span key={c} className="flex items-center gap-2"><span className="size-5 rounded-full border border-black/20" style={{ background: colorHex(c) }} />{c}</span>]))}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Année" type="number" inputMode="numeric" min={1950} max={new Date().getFullYear() + 1} required placeholder="2020" {...bind("year")} />
            <Field label="Kilométrage" type="number" inputMode="numeric" min={0} max={1500000} required placeholder="45000" {...bind("km")} />
          </div>
          {chips("fuel", "Énergie", FUELS.map((x) => [x, x]))}
          {chips("gearbox", "Boîte de vitesses", GEARBOXES.map((x) => [x, x]))}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Places" type="number" min={1} max={9} required {...bind("seats")} />
            <Field label="Portes" type="number" min={2} max={5} required {...bind("doors")} />
            <Field label="Puissance (ch)" type="number" min={1} max={2000} placeholder="Facultatif" {...bind("power")} />
            <Field label="Version" maxLength={60} placeholder="Facultatif" {...bind("version")} />
          </div>
          <Field label="Ville où se trouve la voiture" list="villes-depot" required maxLength={60} placeholder="Lyon" autoComplete="off" {...bind("city")} />
          <datalist id="villes-depot">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
        </div>

        <div {...box(1)}>
          <p className="text-lg">Choisissez l’un, l’autre ou les deux.</p>
          <div data-mode="louer" className={`rounded-2xl border-2 p-5 ${v.rent ? "border-mode" : "border-ligne"}`}>
            <label className="flex cursor-pointer items-center gap-3 text-xl font-semibold"><input type="checkbox" name="rent" checked={v.rent} onChange={(e) => set("rent", e.target.checked)} className="size-6 accent-mode" />Je la loue</label>
            {v.rent && <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Prix par jour (€)" type="number" inputMode="numeric" min={5} max={5000} required placeholder="35" {...bind("rent_price")} />
              <Field label="Caution (€)" type="number" inputMode="numeric" min={0} max={20000} hint="Rendue au retour du véhicule." {...bind("deposit")} />
            </div>}
          </div>
          <div data-mode="acheter" className={`rounded-2xl border-2 p-5 ${v.sale ? "border-mode" : "border-ligne"}`}>
            <label className="flex cursor-pointer items-center gap-3 text-xl font-semibold"><input type="checkbox" name="sale" checked={v.sale} onChange={(e) => set("sale", e.target.checked)} className="size-6 accent-mode" />Je la vends</label>
            {v.sale && <Field className="mt-5 sm:max-w-[50%]" label="Prix de vente (€)" type="number" inputMode="numeric" min={100} max={2000000} required placeholder="12900" {...bind("sale_price")} />}
          </div>
        </div>

        <div {...box(2)}>
          <fieldset><legend className="label">Photos ({photos.length} sur {MAX_PHOTOS})</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((p, i) => (
                <div key={p.key} className="relative aspect-[3/2] overflow-hidden rounded-xl bg-brume">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  <div className="absolute inset-x-2 top-2 flex justify-between">
                    {i === 0 ? <span className="self-start rounded-md bg-ink px-2 py-0.5 text-[0.9rem] font-medium text-white">Principale</span>
                      : <button type="button" className="grid size-10 place-items-center rounded-full bg-white shadow" aria-label={`Mettre la photo ${i + 1} en premier`} onClick={() => setPhotos([p, ...photos.filter((x) => x !== p)])}><Star size={18} /></button>}
                    <button type="button" className="grid size-10 place-items-center rounded-full bg-white text-stop shadow" aria-label={`Retirer la photo ${i + 1}`} onClick={() => setPhotos(photos.filter((x) => x !== p))}><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
              {photos.length < MAX_PHOTOS && (
                <label className="relative flex aspect-[3/2] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#a9b5c6] p-3 text-center font-semibold hover:border-mode hover:bg-mode-soft has-focus-visible:border-mode">
                  <ImagePlus size={26} aria-hidden />{loading ? "Préparation…" : "Ajouter des photos"}
                  <input type="file" accept="image/*" multiple disabled={loading} className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => { const input = e.target; addPhotos(input.files).then(() => { input.value = ""; }); }} />
                </label>
              )}
            </div>
            <p className="hint mt-2">Commencez par une vue de trois quarts avant. Sans photo, nous affichons une illustration du véhicule.</p>
          </fieldset>
          <label className="block"><span className="label">Description</span>
            <textarea rows={7} required maxLength={3000} className="field" placeholder="État général, entretien, lieu de remise des clés…" {...bind("description")} /></label>
          <fieldset><legend className="label">Équipements</legend><div className="flex flex-wrap gap-2">
            {FEATURES.map((f) => <label key={f} className="choice min-h-11"><input type="checkbox" name="features" value={f} defaultChecked={car?.features.includes(f)} />{f}</label>)}
          </div></fieldset>
        </div>

        {!logged && (
          <div {...box(3)}>
            <p className="text-lg">Ces informations créent votre compte. Vous y retrouverez vos annonces et les demandes reçues. <Link href="/connexion?next=/deposer" className="font-semibold text-mode underline underline-offset-4">J’ai déjà un compte</Link></p>
            {chips("kind", "Vous êtes", [["particulier", "Particulier"], ["pro", "Professionnel"]])}
            {v.kind === "pro" && <Field label="Nom de la société" name="company" required maxLength={80} autoComplete="organization" />}
            <ContactFields />
            <Field label="Mot de passe" name="password" type="password" minLength={8} required autoComplete="new-password" hint="8 caractères au minimum." />
          </div>
        )}

        <div className="mt-9 space-y-4">
          <FormError>{error}</FormError>
          <div className="flex gap-3">
            {step > 0 && <button type="button" className="btn btn-line" onClick={() => { setError(null); setStep(step - 1); }}><ArrowLeft size={19} aria-hidden />Retour</button>}
            <button className="btn btn-main flex-1 sm:flex-none sm:px-9" disabled={busy || loading}>{busy ? "Envoi en cours…" : step < steps.length - 1 ? "Continuer" : car ? "Enregistrer les modifications" : "Publier l’annonce"}</button>
          </div>
        </div>
      </form>

      <aside className="hidden lg:block" aria-label="Aperçu de l’annonce"><div className="sticky top-28">
        <p className="mb-3 font-semibold">Aperçu de votre annonce</p>
        <CarCard preview car={{
          brand: v.brand || "Marque", model: v.model || "et modèle", version: v.version || null, year: n(v.year) || new Date().getFullYear(), km: n(v.km), fuel: v.fuel || "Énergie",
          gearbox: v.gearbox, body: v.body || "citadine", color: v.color, city: v.city || "Votre ville", rent_price: v.rent && n(v.rent_price) ? n(v.rent_price) : null,
          sale_price: v.sale && n(v.sale_price) ? n(v.sale_price) : null, photos: photos.map((p) => p.url), rating: null, reviews: 0,
        }} />
      </div></aside>
    </div>
  );
}
