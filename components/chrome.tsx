"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, CircleUserRound, Heart, Plus, Search } from "lucide-react";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-sign text-[1.6rem] font-bold leading-none tracking-tight">
      <svg viewBox="0 0 40 40" className="size-9" aria-hidden>
        <rect width="40" height="40" rx="9" className="fill-autoroute" />
        <rect x="3" y="3" width="34" height="34" rx="6.5" fill="none" stroke="#fff" strokeWidth="2" />
        <path d="M20 8.500 30 19.500h-6.200V31h-7.600V19.500H10z" fill="#fff" />
      </svg>
      Drive Up
    </span>
  );
}

const Badge = ({ n }: { n: number }) =>
  n > 0 ? (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-stop px-1 text-xs font-semibold text-white">
      {n}<span className="sr-only"> à traiter</span>
    </span>
  ) : null;

export function Header({ name, todo }: { name: string | null; todo: number }) {
  const link = "rounded-lg px-3 py-2 font-medium hover:bg-brume";
  return (
    <header className="sticky top-0 z-30 border-b border-ligne bg-white">
      <div className="wrap flex h-16 items-center gap-1 lg:h-[4.5rem]">
        <Link href="/" className="mr-5 rounded-lg" aria-label="Drive Up, accueil"><Logo /></Link>
        <nav aria-label="Principale" className="hidden items-center lg:flex">
          <Link href="/vehicules?mode=louer" className={link}>Louer</Link>
          <Link href="/vehicules?mode=acheter" className={link}>Acheter</Link>
        </nav>
        <nav aria-label="Compte" className="ml-auto hidden items-center gap-1 lg:flex">
          <Link href="/favoris" className={link}>Favoris</Link>
          <Link href="/demandes" className={link}>Mes demandes</Link>
          <Link href={name ? "/espace" : "/connexion"} className={`${link} flex items-center gap-2`}>
            <CircleUserRound size={20} aria-hidden />{name ?? "Se connecter"}<Badge n={todo} />
          </Link>
          <Link href="/deposer" className="btn btn-sm btn-main ml-2">Déposer une annonce</Link>
        </nav>
        {!name && <Link href="/connexion" className="ml-auto rounded-lg px-2 py-2 font-medium lg:hidden">Se connecter</Link>}
      </div>
    </header>
  );
}

export function BottomNav({ logged, todo }: { logged: boolean; todo: number }) {
  const path = usePathname();
  const items = [
    { href: "/vehicules", label: "Chercher", icon: Search },
    { href: "/favoris", label: "Favoris", icon: Heart },
    { href: "/deposer", label: "Déposer", icon: Plus },
    { href: "/demandes", label: "Demandes", icon: CalendarCheck },
    { href: logged ? "/espace" : "/connexion", label: "Compte", icon: CircleUserRound },
  ];
  return (
    <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-ligne bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ href, label, icon: Icon }) => {
        const on = path === href || path.startsWith(href + "/");
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}
            className={`relative flex h-[4.25rem] flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium ${on ? "text-autoroute" : "text-bitume"}`}>
            <Icon size={23} strokeWidth={on ? 2.4 : 1.9} aria-hidden />{label}
            {label === "Compte" && todo > 0 && <span className="absolute right-[22%] top-1.5"><Badge n={todo} /></span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function Footer() {
  const l = "hover:underline underline-offset-4";
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="wrap flex flex-col gap-10 py-12 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-white/75">Des voitures à louer ou à acheter, proposées par des particuliers et des professionnels.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-14 gap-y-2.5">
          <Link className={l} href="/vehicules?mode=louer">Louer une voiture</Link>
          <Link className={l} href="/deposer">Déposer une annonce</Link>
          <Link className={l} href="/vehicules?mode=acheter">Acheter une voiture</Link>
          <Link className={l} href="/espace">Gérer mes annonces</Link>
          <Link className={l} href="/demandes">Suivre une demande</Link>
          <Link className={l} href="/a-propos">À propos</Link>
        </div>
      </div>
      <div className="border-t border-white/15"><p className="wrap py-5 text-[0.95rem] text-white/70">Projet d’école. Les annonces, les personnes et les avis de démonstration sont fictifs.</p></div>
    </footer>
  );
}
