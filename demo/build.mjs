// Construit la démo : le vrai code du site, exécuté entièrement dans le navigateur.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/postcss";
import esbuild from "esbuild";
import postcss from "postcss";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = path.join(root, "demo/dist"), shim = (f) => path.join(root, "demo/shims", f);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("Passage introuvable : " + a.slice(0, 60)); return s.replace(a, b); };
const patches = {
  "lib/actions.ts": (s) => {
    const a = s.indexOf("async function storePhoto"), b = s.indexOf("async function dropFiles");
    if (a < 0 || b < 0) throw new Error("storePhoto introuvable");
    // Sans serveur, la photo est réduite puis gardée dans la base du navigateur.
    return s.slice(0, a) + `async function storePhoto(file: File) {
  try {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.75);
  } catch { return bad(\`« \${file.name.slice(0, 60)} » n'est pas une photo lisible. Utilisez un fichier JPG, PNG ou WebP.\`); }
}
` + s.slice(b);
  },
  "app/demandes/[token]/page.tsx": (s) => swap(swap(s, "Gardez le lien de cette page : il permet de suivre votre demande depuis n’importe quel appareil. Ne le partagez pas.", "Retrouvez-la à tout moment dans « Mes demandes »."), "<CopyLink />", ""),
};

await esbuild.build({
  entryPoints: [path.join(root, "demo/main.tsx")], outfile: path.join(out, "app.js"), bundle: true, minify: true, format: "iife", target: "es2022", jsx: "automatic", charset: "utf8",
  define: { "process.env.NODE_ENV": '"production"', "process.env.DATA_DIR": "undefined", "process.env.SEED": "undefined" }, external: ["fs", "path", "crypto"],
  plugins: [{
    name: "navigateur",
    setup(b) {
      const map = { "better-sqlite3": "sqlite.ts", "node:crypto": "node.ts", "node:fs": "node.ts", "node:fs/promises": "node.ts", "node:path": "node.ts", sharp: "node.ts",
        "next/link": "next.tsx", "next/navigation": "next.tsx", "next/headers": "next.tsx", "next/cache": "next.tsx" };
      b.onResolve({ filter: /^(better-sqlite3|node:.*|sharp|next\/.*)$/ }, (a) => ({ path: shim(map[a.path]) }));
      b.onResolve({ filter: /^server-only$/ }, () => ({ path: "vide", namespace: "vide" }));
      b.onLoad({ filter: /.*/, namespace: "vide" }, () => ({ contents: "" }));
      b.onResolve({ filter: /^@\/lib\/actions$/ }, () => ({ path: shim("actions.ts") }));
      b.onLoad({ filter: /[\\/](app|components|lib)[\\/].*\.(tsx?|json)$/ }, (a) => {
        const rel = path.relative(root, a.path).replaceAll("\\", "/");
        if (!/^(app|components|lib)\//.test(rel)) return;
        let s = fs.readFileSync(a.path, "utf8");
        if (patches[rel]) s = patches[rel](s);
        // Les images sont à côté de la page, en chemins relatifs.
        return { contents: s.replace(/(["'`])\/(cars|scenes)\//g, "$1$2/"), loader: rel.endsWith(".json") ? "json" : rel.endsWith("x") ? "tsx" : "ts" };
      });
    },
  }],
});

const css = await postcss([tailwind({ base: root, optimize: true })]).process(fs.readFileSync(path.join(root, "app/globals.css"), "utf8"), { from: path.join(root, "app/globals.css") });
const font = fs.readFileSync(path.join(root, "node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2")).toString("base64");
fs.writeFileSync(path.join(out, "app.css"), `@font-face{font-family:"Instrument Sans Variable";font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,${font}) format("woff2")}\n${css.css}`);
for (const d of ["cars", "scenes"]) fs.cpSync(path.join(root, "public", d), path.join(out, d), { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Drive Up, location et vente de voitures</title>
<meta name="claude:search" content="Démo interactive d'un site de location et de vente de voitures au Congo, prix en francs CFA, entre particuliers et professionnels. On cherche une voiture par ville, dates ou budget, on réserve sans compte, on dépose une annonce et on répond aux demandes. Interface claire avec un accent orange et de grandes photos. Projet d'école, données fictives gardées dans le navigateur.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<link rel="stylesheet" href="app.css">
</head>
<body>
<div id="app" class="flex min-h-dvh flex-col pb-16 lg:pb-0"><p style="padding:40px">Chargement de Drive Up…</p></div>
<script src="app.js"></script>
</body>
</html>
`);
console.log(fs.readdirSync(out).map((f) => `${f} ${Math.round(fs.statSync(path.join(out, f)).size / 1024)} Ko`).join("\n"));
