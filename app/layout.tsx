import type { Metadata, Viewport } from "next";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/700.css";
import "./globals.css";
import { currentUser } from "@/lib/auth";
import { ownerTodo } from "@/lib/queries";
import { Footer, Header, BottomNav } from "@/components/chrome";
import { FavoritesProvider } from "@/components/favorites";

export const metadata: Metadata = {
  title: { default: "Drive Up : louez ou achetez une voiture près de chez vous", template: "%s | Drive Up" },
  description: "Des voitures de particuliers et de professionnels, à louer ou à acheter. Réservez en deux minutes, sans créer de compte.",
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const todo = user ? ownerTodo(user.id) : 0;
  return (
    <html lang="fr">
      <body className="flex min-h-dvh flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Aller au contenu</a>
        <FavoritesProvider>
          <Header name={user?.company ?? user?.name.split(" ")[0] ?? null} todo={todo} />
          <main id="contenu" className="flex-1">{children}</main>
          <Footer />
          <BottomNav logged={!!user} todo={todo} />
        </FavoritesProvider>
      </body>
    </html>
  );
}
