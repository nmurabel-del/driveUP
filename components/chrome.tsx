"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu as MenuIcon, X } from "lucide-react";

/** La route qui monte vers l'horizon : un tracé simple, une seule couleur. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-[19px] font-semibold leading-none tracking-[-0.01em]">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden><rect width="32" height="32" rx="8" className="fill-accent" /><path d="M9 24 14.500 8h3L23 24h-4.200L16 14.500 13.200 24z" className="fill-ink" /></svg>
      Drive Up
    </span>
  );
}

const Badge = ({ n }: { n: number }) =>
  n > 0 ? <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-ink">{n}<span className="sr-only"> à traiter</span></span> : null;

export function Header({ name, todo }: { name: string | null; todo: number }) {
  const home = usePathname() === "/";
  const [top, setTop] = useState(true);
  useEffect(() => {
    const f = () => setTop(window.scrollY < 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  // Sur la photo d'accueil l'en-tête est transparent, puis il devient blanc dès que l'on descend.
  const over = home && top;
  const link = `rounded-control px-3 py-2 text-[15px] transition-colors ${over ? "hover:bg-white/15" : "text-second hover:bg-surface hover:text-ink"}`;
  return (
    <header className={`sticky top-0 z-30 transition-[background-color,border-color,color] duration-300 ${over ? "border-b border-transparent text-white" : "border-b border-line bg-white"}`}>
      <div className="wrap flex h-16 items-center gap-1">
        <Link href="/" className="mr-6 rounded-control" aria-label="Drive Up, accueil"><Logo /></Link>
        <nav aria-label="Principale" className="hidden items-center lg:flex">
          <Link href="/vehicules?mode=louer" className={link}>Louer</Link>
          <Link href="/vehicules?mode=acheter" className={link}>Acheter</Link>
        </nav>
        <nav aria-label="Compte" className="ml-auto hidden items-center gap-1 lg:flex">
          <Link href="/favoris" className={link}>Favoris</Link>
          <Link href="/demandes" className={link}>Mes demandes</Link>
          <Link href={name ? "/espace" : "/connexion"} className={`${link} flex items-center gap-2`}>{name ?? "Se connecter"}<Badge n={todo} /></Link>
          <Link href="/deposer" className={`btn btn-sm ml-3 ${over ? "bg-white text-ink hover:bg-surface" : "btn-ink"}`}>Déposer une annonce</Link>
        </nav>
        <Menu name={name} todo={todo} over={over} />
      </div>
    </header>
  );
}

/** Menu burger, sur mobile et tablette. */
function Menu({ name, todo, over }: { name: string | null; todo: number; over: boolean }) {
  const path = usePathname();
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const show = () => { box.current?.showModal(); setOpen(true); };
  const close = () => box.current?.close();
  // La page derrière ne défile pas, et le menu se ferme si l'écran devient large.
  useEffect(() => {
    if (!open) return;
    const wide = matchMedia("(min-width: 1024px)");
    document.documentElement.style.overflow = "hidden";
    wide.addEventListener("change", close);
    return () => { document.documentElement.style.overflow = ""; wide.removeEventListener("change", close); };
  }, [open]);
  const links: [string, string][] = [["/", "Accueil"], ["/vehicules?mode=louer", "Louer une voiture"], ["/vehicules?mode=acheter", "Acheter une voiture"], ["/favoris", "Favoris"], ["/demandes", "Mes demandes"], ["/a-propos", "À propos"]];
  const button = "relative -mr-2.5 ml-auto grid size-11 place-items-center rounded-control transition-colors";
  return (
    <div className="ml-auto lg:hidden">
      <button type="button" aria-label="Ouvrir le menu" aria-haspopup="dialog" aria-expanded={open} onClick={show} className={`${button} ${over ? "hover:bg-white/15" : "hover:bg-surface"}`}>
        <MenuIcon size={26} strokeWidth={1.75} aria-hidden />
        {todo > 0 && <span className="absolute right-1.5 top-1.5 size-3 rounded-full border-2 border-white bg-accent"><span className="sr-only">{todo} à traiter</span></span>}
      </button>
      <dialog ref={box} aria-label="Menu" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget || (e.target as Element).closest("a")) close(); }}
        className="menu m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-white sm:max-w-sm p-0 text-ink">
        <div className="flex min-h-full flex-col px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-8">
          <div className="flex h-16 shrink-0 items-center"><Logo />
            <button type="button" aria-label="Fermer le menu" onClick={close} className={`${button} hover:bg-surface`}><X size={26} strokeWidth={1.75} aria-hidden /></button></div>
          <nav aria-label="Menu" className="mt-4 flex flex-col">
            {links.map(([href, label]) => {
              const on = path === href;
              return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex min-h-14 items-center border-b border-line text-[22px] tracking-[-0.01em] ${on ? "text-accent-ink" : ""}`}>{label}</Link>;
            })}
          </nav>
          <div className="mt-auto grid gap-3 pt-8">
            <Link href="/deposer" className="btn btn-main w-full">Déposer une annonce</Link>
            <Link href={name ? "/espace" : "/connexion"} className="btn btn-line w-full">{name ? "Mon espace" : "Se connecter"}<Badge n={todo} /></Link>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function Footer() {
  const l = "text-second transition-colors hover:text-ink";
  return (
    <footer className="mt-24 border-t border-line">
      <div className="wrap flex flex-col gap-10 py-14 md:flex-row md:justify-between">
        <div><Logo /><p className="mt-4 max-w-[34ch] text-second">Des voitures à louer ou à acheter, partout au Congo, proposées par des particuliers et des professionnels</p></div>
        <div className="grid grid-cols-2 gap-x-16 gap-y-3">
          <Link className={l} href="/vehicules?mode=louer">Louer une voiture</Link><Link className={l} href="/deposer">Déposer une annonce</Link>
          <Link className={l} href="/vehicules?mode=acheter">Acheter une voiture</Link><Link className={l} href="/espace">Gérer mes annonces</Link>
          <Link className={l} href="/demandes">Suivre une demande</Link><Link className={l} href="/a-propos">À propos</Link>
        </div>
      </div>
      <p className="wrap pb-8 text-[15px] text-muted">Projet d’école. Les annonces, les personnes et les avis de démonstration sont fictifs.</p>
    </footer>
  );
}
