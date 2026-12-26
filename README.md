# Drive Up

Site web de location et de vente de voitures au Congo-Brazzaville, entre particuliers et professionnels (projet d'école). Les prix sont en francs CFA.

## Lancer le site

Il faut [Node.js](https://nodejs.org) 20.9 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:3000
```

Pour la version optimisée : `npm run build`, puis `npm start`.
La base de données et ses données de démonstration se créent toutes seules au premier lancement, dans `data/`.
Pour repartir de zéro : arrêter le site, `npm run db:reset`, puis relancer.

### Comptes de démonstration

| Profil | E-mail | Mot de passe |
| --- | --- | --- |
| Particulier (Grâce, Brazzaville) | `demo@driveup.fr` | `driveup2026` |
| Professionnel (Garage du Fleuve, Pointe-Noire) | `pro@driveup.fr` | `driveup2026` |

Avant une vraie mise en ligne, lancer le site avec `SEED=0` et un dossier `data/` vide : aucun compte de démonstration n'est créé.

### Démo sans serveur

`npm run demo` construit dans `demo/dist` une version qui exécute le vrai code du site dans le navigateur (SQLite compris). Chaque visiteur a ses propres données ; rien n'est partagé entre appareils. Elle sert à montrer le site, pas à le mettre en service.

## Ce que l'on peut faire

**Louer ou acheter, sans compte**
- Chercher par ville, dates, marque, budget, type, énergie, boîte, places, année, kilométrage.
- Choisir ses dates sur un calendrier qui barre les jours déjà réservés, avec le prix total affiché tout de suite.
- Demander une visite et faire une offre pour un achat.
- Suivre sa demande et discuter avec le propriétaire grâce à un lien personnel.
- Garder des favoris et laisser un avis après la location.

**Proposer une voiture**
- Déposer une annonce en quatre étapes avec aperçu en direct ; le compte se crée à la dernière.
- La louer, la vendre, ou les deux.
- Accepter ou refuser les demandes, répondre aux messages, modifier, mettre en pause ou supprimer une annonce.
- Marquer une voiture louée (avec sa date de retour), rendue ou vendue.

## Règles importantes

- Le jour de départ et le jour de retour comptent tous les deux : du 10 au 12, trois jours sont facturés.
- Une demande en attente ne bloque pas les dates. Seule une demande acceptée les bloque, et deux locations acceptées ne peuvent pas se chevaucher.
- Accepter une location décline les autres demandes en attente sur la même période.
- Pendant une location, l'annonce reste visible avec la date de retour ; la voiture redevient libre à cette date, ou dès que le propriétaire la marque rendue.
- Une voiture vendue quitte les recherches et ses demandes en attente sont déclinées. On ne peut ni vendre ni supprimer une voiture en location ou réservée.
- Les coordonnées du propriétaire n'apparaissent qu'une fois la demande acceptée.

## Technique

| Élément | Choix |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Style | Tailwind CSS, police Instrument Sans |
| Base de données | SQLite (`better-sqlite3`), sans serveur à installer |
| Photos | Réduites dans le navigateur, puis converties en WebP sans métadonnées (`sharp`) |

```
app/          pages du site
components/   éléments d'interface (calendrier, cartes, formulaires…)
lib/db.ts     schéma de la base         lib/queries.ts  lectures
lib/seed.ts   données de démonstration  lib/actions.ts  écritures et contrôles
```

SQLite et les photos vivent sur le disque : l'hébergement doit offrir un disque persistant (VPS, Railway, Render, Fly.io). Vercel ne convient pas en l'état. La variable `DATA_DIR` change l'emplacement du dossier.

## Design

Univers : la route et la piste de terre rouge. Des gris à peine chauds, un seul accent orange, de grandes photos, et une signature : le trait d'itinéraire du départ au retour (recherche, réservation, suivi, étapes).
Les couleurs, rayons et animations sont définis en haut de `app/globals.css`.

- Design guidé par le skill [`unslop`](https://github.com/heydamir/unslop) de Damir Sokolovsky (CC BY 4.0).
- Photos de démonstration : Unsplash et Pexels, liste dans la page « À propos ».

## Limites actuelles

Pas de paiement en ligne, pas d'envoi d'e-mails, pas de récupération de mot de passe, pas de vérification d'identité, pas d'espace administrateur.
