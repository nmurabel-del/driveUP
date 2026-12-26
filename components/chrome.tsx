"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarCheck, CircleUserRound, Heart, Plus, Search } from "lucide-react";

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
        {!name && <Link href="/connexion" className={`${link} ml-auto lg:hidden`}>Se connecter</Link>}
      </div>
    </header>
  );
}

export function BottomNav({ logged, todo }: { logged: boolean; todo: number }) {
  const path = usePathname();
  const items = [
    { href: "/vehicules", label: "Chercher", icon: Search }, { href: "/favoris", label: "Favoris", icon: Heart },
    { href: "/deposer", label: "Déposer", icon: Plus }, { href: "/demandes", label: "Demandes", icon: CalendarCheck },
    { href: logged ? "/espace" : "/connexion", label: "Compte", icon: CircleUserRound },
  ];
  return (
    <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ href, label, icon: Icon }) => {
        const on = path === href || path.startsWith(href + "/");
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[13px] transition-colors ${on ? "font-medium text-ink" : "text-muted"}`}>
            <Icon size={22} strokeWidth={1.5} className={on ? "text-accent-ink" : ""} aria-hidden />{label}
            {label === "Compte" && todo > 0 && <span className="absolute right-[20%] top-1"><Badge n={todo} /></span>}
          </Link>
        );
      })}
    </nav>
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
