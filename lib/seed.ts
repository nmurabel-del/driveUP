import type { Database } from "better-sqlite3";
import { randomBytes } from "node:crypto";
import { addDays, fold, rentalDays, today } from "./format";
import { hashPassword } from "./password";
import photos from "./seed-photos.json";

/* Données de démonstration : personnes, annonces et avis sont fictifs. */

const USERS = [
  ["particulier", "Camille Laurent", null, "demo@driveup.fr", "06 00 00 00 01", "Lyon", "Je loue mes voitures quand je ne m'en sers pas, surtout en semaine. Remise des clés près de la Part-Dieu."],
  ["pro", "Hugo Marchand", "Garage des Quais", "pro@driveup.fr", "04 00 00 00 02", "Bordeaux", "Garage familial. Toutes nos occasions sont révisées et vendues avec leur carnet d'entretien."],
  ["particulier", "Inès Benali", null, "ines@exemple.fr", "06 00 00 00 03", "Marseille", "Disponible soir et week-end, réponse rapide."],
  ["pro", "Sophie Renaud", "Riviera Mobilité", "contact@riviera.exemple.fr", "04 00 00 00 04", "Nice", "Location courte et moyenne durée sur la Côte d'Azur, livraison possible à la gare."],
  ["particulier", "Thomas Girard", null, "thomas@exemple.fr", "06 00 00 00 05", "Paris", null],
  ["pro", "Karim Diallo", "Atlantique Auto", "contact@atlantique.exemple.fr", "02 00 00 00 06", "Nantes", "Concession multimarque, spécialiste de l'hybride et de l'électrique."],
] as const;

type S = [key: string, owner: number, brand: string, model: string, version: string, year: number, km: number, fuel: string, gearbox: string,
  body: string, seats: number, doors: number, power: number, color: string, city: string, rent: number | null, deposit: number | null,
  sale: number | null, features: string[], description: string];
const AC = "Climatisation", BT = "Bluetooth", CP = "Apple CarPlay / Android Auto", CAM = "Caméra de recul", REG = "Régulateur de vitesse",
  GPS = "GPS", CH = "Sièges chauffants", TOIT = "Toit ouvrant", ATT = "Attelage", BAR = "Barres de toit", KEY = "Accès sans clé", KID = "Siège enfant";

const CARS: S[] = [
  ["polo", 1, "Volkswagen", "Polo", "1.2 TSI 90 Lounge", 2017, 68200, "Essence", "Manuelle", "citadine", 5, 5, 90, "Bleu", "Lyon", 34, 500, null, [AC, BT, REG], "Petite, sobre et facile à garer. Parfaite pour la ville comme pour un week-end dans les monts du Lyonnais.\n\nRemise des clés à la Part-Dieu, à cinq minutes de la gare. Pneus toutes saisons."],
  ["model3", 6, "Tesla", "Model 3", "Grande Autonomie", 2023, 29800, "Électrique", "Automatique", "berline", 5, 4, 351, "Blanc", "Nantes", 89, 1500, 34900, [AC, GPS, BT, CAM, REG, CH, KEY], "Environ 500 km d'autonomie en usage mixte. Câble de recharge fourni.\n\nNous prenons un quart d'heure au départ pour vous expliquer la recharge et les aides à la conduite."],
  ["slk", 4, "Mercedes-Benz", "SLK", "200 Pack AMG", 2015, 58700, "Essence", "Automatique", "cabriolet", 2, 2, 184, "Rouge", "Nice", 95, 1500, 23900, [AC, GPS, BT, REG, CH], "La corniche, cheveux au vent. Le toit rigide se replie en vingt secondes environ.\n\nLivraison possible à la gare de Nice-Ville."],
  ["rav4", 6, "Toyota", "RAV4", "Hybride 218", 2021, 41500, "Hybride", "Automatique", "suv", 5, 5, 218, "Gris", "Nantes", 62, 900, 28900, [AC, GPS, BT, CP, CAM, REG, BAR], "Spacieux et peu gourmand, autour de 6 L aux 100. Le coffre avale une poussette et les valises.\n\nEntretien suivi dans le réseau."],
  ["combi", 1, "Volkswagen", "Combi", "T2 aménagé", 1974, 85000, "Essence", "Manuelle", "utilitaire", 4, 4, 50, "Orange", "Lyon", 110, 1500, null, [BAR], "Banquette-lit, petite cuisine et rideaux : tout est là pour partir quelques jours. On roule tranquillement, 90 km/h au plus.\n\nJe vous explique la boîte et les petites habitudes du moteur au départ."],
  ["serie3", 2, "BMW", "Série 3", "320d M Sport", 2017, 94600, "Diesel", "Automatique", "berline", 5, 4, 190, "Blanc", "Bordeaux", null, null, 21900, [AC, GPS, BT, CAM, REG, CH], "Berline routière en très bon état, carnet complet.\n\nGarantie 6 mois, financement possible."],
  ["focus", 1, "Ford", "Focus", "1.0 EcoBoost 125 Titanium", 2016, 87300, "Essence", "Manuelle", "citadine", 5, 5, 125, "Gris", "Lyon", 32, 500, 8900, [AC, BT, REG, ATT], "Fiable et agréable sur route, avec un vrai coffre. Quelques traces de stationnement sur le pare-chocs arrière.\n\nContrôle technique de moins de six mois."],
  ["wrangler", 3, "Jeep", "Wrangler", "Unlimited Sahara", 2016, 78100, "Diesel", "Automatique", "suv", 5, 5, 200, "Rouge", "Marseille", 79, 1200, null, [AC, GPS, BT, REG, CH, ATT], "Quatre roues motrices et toit démontable : prête pour le Verdon ou les pistes.\n\nChaînes à neige dans le coffre l'hiver."],
  ["evoque", 2, "Land Rover", "Range Rover Evoque", "SD4 Dynamic", 2014, 102400, "Diesel", "Automatique", "suv", 4, 3, 190, "Blanc", "Bordeaux", null, null, 19900, [AC, GPS, BT, CAM, REG, CH, TOIT], "Version trois portes. Distribution vérifiée, quatre pneus neufs.\n\nVisible au garage du mardi au samedi."],
  ["corolla", 6, "Toyota", "Corolla", "Berline Hybride 122", 2020, 49800, "Hybride", "Automatique", "berline", 5, 4, 122, "Blanc", "Nantes", 42, 600, 17800, [AC, BT, CP, CAM, REG], "Elle roule en électrique une bonne partie du temps en ville. Autour de 4,5 L aux 100.\n\nGarantie constructeur encore active."],
  ["a5", 5, "Audi", "A5 Sportback", "2.0 TDI 177 S line", 2014, 118500, "Diesel", "Automatique", "berline", 5, 5, 177, "Bleu", "Paris", 58, 900, 16900, [AC, GPS, BT, REG, CH], "Confortable sur autoroute, consommation autour de 5,5 L. Stationnée en parking fermé dans le 12e.\n\nVendue ou louée, au choix."],
  ["spyder", 4, "Porsche", "718 Spyder", "4.0", 2021, 18900, "Essence", "Manuelle", "cabriolet", 2, 2, 420, "Jaune", "Nice", 290, 4000, null, [AC, GPS, BT, CP, CH], "Une vraie voiture de conduite, pour un anniversaire ou le col de Turini.\n\nConducteur de 25 ans minimum, cinq ans de permis."],
  ["classeg", 4, "Mercedes-Benz", "Classe G", "350 d", 2016, 71200, "Diesel", "Automatique", "suv", 5, 5, 245, "Argent", "Nice", 190, 3000, 74900, [AC, GPS, BT, CAM, REG, CH, TOIT, ATT], "Révision complète en début de saison. Très demandé l'hiver pour monter aux stations.\n\nRéservez quelques semaines à l'avance."],
  ["i30", 5, "Hyundai", "i30 N", "Performance 275", 2019, 52600, "Essence", "Manuelle", "citadine", 5, 5, 275, "Rouge", "Paris", null, null, 23500, [AC, GPS, BT, CP, CAM, REG, CH, KEY], "Compacte sportive entièrement d'origine, jamais allée sur circuit.\n\nEssai possible le week-end sur rendez-vous."],
  ["expedition", 3, "Ford", "Expedition", "3.5 V6 Limited", 2019, 66300, "Essence", "Automatique", "suv", 7, 5, 375, "Blanc", "Marseille", 105, 1500, null, [AC, GPS, BT, CP, CAM, REG, CH, KEY, ATT, KID], "Sept vraies places et un coffre immense : la voiture des grandes familles et des groupes.\n\nSiège enfant (9 à 18 kg) prêté sur demande."],
  ["a3", 6, "Audi", "A3 Berline", "35 TFSI S line", 2018, 63900, "Essence", "Automatique", "berline", 5, 4, 150, "Gris", "Rennes", 49, 700, 20500, [AC, GPS, BT, CP, REG, CH], "Bien équipée, silencieuse, parfaite pour les trajets professionnels.\n\nVisible à notre agence de Rennes."],
  ["rs6", 2, "Audi", "RS6 Avant", "4.0 V8 TFSI", 2016, 89700, "Essence", "Automatique", "break", 5, 5, 560, "Noir", "Bordeaux", null, null, 62900, [AC, GPS, BT, CAM, REG, CH, TOIT, KEY], "Un break familial au tempérament de sportive. Historique limpide, deux propriétaires.\n\nGarantie 12 mois, reprise de votre véhicule possible."],
  ["models", 5, "Tesla", "Model S", "75D", 2015, 121000, "Électrique", "Automatique", "berline", 5, 5, 333, "Noir", "Paris", 75, 1200, null, [AC, GPS, BT, CAM, REG, CH, KEY], "Grand coffre à l'avant et à l'arrière, environ 380 km d'autonomie.\n\nRemise des clés près de la porte de Vincennes."],
  ["tacoma", 3, "Toyota", "Tacoma", "TRD équipé", 2018, 83400, "Essence", "Automatique", "utilitaire", 5, 4, 278, "Beige", "Marseille", 98, 1500, 36500, [AC, BT, CAM, REG, ATT, BAR], "Pick-up préparé pour le voyage : tente de toit, éclairage et rangements.\n\nUne journée de prise en main conseillée avant un long départ."],
  ["serie4", 2, "BMW", "Série 4 Coupé", "430i M Sport", 2017, 72800, "Essence", "Automatique", "coupe", 4, 2, 252, "Bleu", "Bordeaux", 69, 1200, 25900, [AC, GPS, BT, REG, CH], "Un coupé élégant et facile au quotidien. Possibilité de le louer trois jours avant de vous décider.\n\nRévision faite en début d'année."],
  ["mga", 4, "MG", "MGA", "1600 Roadster", 1960, 48000, "Essence", "Manuelle", "cabriolet", 2, 2, 80, "Rouge", "Nice", 180, 2500, null, [], "Pour un mariage ou une balade dans l'arrière-pays. Entretenue par un spécialiste.\n\nLocation avec prise en main d'une demi-heure."],
  ["accent", 5, "Hyundai", "Accent", "1.4 Blue", 2018, 59400, "Essence", "Manuelle", "berline", 5, 4, 100, "Noir", "Paris", 29, 400, 9400, [AC, BT, REG], "Simple, propre et économique. Idéale pour quelques jours en Île-de-France.\n\nParking gratuit juste à côté du lieu de remise des clés."],
  ["panamera", 4, "Porsche", "Panamera", "4S", 2018, 54100, "Essence", "Automatique", "berline", 4, 5, 440, "Noir", "Nice", 240, 4000, 68900, [AC, GPS, BT, CP, CAM, REG, CH, KEY, TOIT], "Quatre vraies places et un confort de grande routière.\n\nConducteur de 25 ans minimum, cinq ans de permis."],
];

const REVIEWS: [car: string, author: string, rating: number, comment: string, daysAgo: number][] = [
  ["polo", "Léa M.", 5, "Voiture impeccable, remise des clés en cinq minutes. Je recommande.", 18],
  ["polo", "Antoine R.", 5, "Très arrangeant sur l'heure de retour, voiture propre.", 47],
  ["polo", "Nadia K.", 4, "Tout s'est bien passé. Le plein n'était pas complet au départ mais c'était noté.", 80],
  ["model3", "Élodie V.", 5, "Explications très claires pour la recharge, aucun stress.", 12],
  ["model3", "Marc T.", 4, "Super voiture. Prévoir un peu de temps pour prendre l'écran en main.", 39],
  ["slk", "Julie B.", 5, "Week-end parfait sur la corniche.", 60],
  ["combi", "Sami H.", 5, "Trois jours dans le Vercors, un souvenir pour la vie. Tout était propre et expliqué.", 9],
  ["combi", "Claire P.", 4, "Il faut aimer rouler doucement, mais quel plaisir.", 33],
  ["a5", "Vincent L.", 4, "Confortable, parking un peu difficile à trouver.", 28],
  ["wrangler", "Chloé F.", 5, "Idéal pour le Verdon, rien à redire.", 51],
  ["spyder", "Romain G.", 5, "Une voiture exceptionnelle, accueil très professionnel.", 70],
  ["expedition", "Famille Petit", 5, "Énorme coffre, siège enfant déjà installé. Merci.", 21],
  ["corolla", "Manon C.", 4, "Première fois en hybride, convaincue.", 15],
  ["focus", "Lucas N.", 5, "Exactement ce qu'il fallait pour la semaine.", 44],
];

export function seed(d: Database) {
  const now = Date.now();
  const iso = (daysAgo: number) => new Date(now - daysAgo * 864e5).toISOString();
  const pw = hashPassword("driveup2026");
  // Seuls les deux comptes de démonstration ont un mot de passe connu.
  const user = d.prepare("INSERT INTO users (kind,name,company,email,phone,city,about,password,created_at) VALUES (?,?,?,?,?,?,?,?,?)");
  USERS.forEach((u, i) => user.run(...u, i < 2 ? pw : hashPassword(randomBytes(24).toString("hex")), iso(400 - i * 40)));

  const car = d.prepare(`INSERT INTO cars (owner_id,brand,model,version,year,km,fuel,gearbox,body,seats,doors,power,color,city,rent_price,deposit,
    sale_price,features,description,search,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const photo = d.prepare("INSERT INTO photos (car_id,url,position) VALUES (?,?,?)");
  const ids: Record<string, number> = {};
  CARS.forEach(([key, ...c], i) => {
    const [owner, brand, model, version, year, km, fuel, gearbox, body, seats, doors, power, color, city, rent, deposit, sale, features, description] = c;
    const id = Number(car.run(owner, brand, model, version, year, km, fuel, gearbox, body, seats, doors, power, color, city, rent, deposit, sale,
      JSON.stringify(features), description, searchText(brand, model, version, city), iso(i * 2 + 1)).lastInsertRowid);
    ids[key] = id;
    ((photos as Record<string, { src: string }[]>)[key] ?? []).forEach((p, n) => photo.run(id, p.src, n));
  });
  const review = d.prepare("INSERT INTO reviews (car_id,author,rating,comment,created_at) VALUES (?,?,?,?,?)");
  for (const [k, author, rating, comment, ago] of REVIEWS) review.run(ids[k], author, rating, comment, iso(ago));

  const req = d.prepare(`INSERT INTO requests (token,ref,car_id,type,name,email,phone,start_date,end_date,visit_date,total,status,created_at,client_seen)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const msg = d.prepare("INSERT INTO messages (request_id,sender,body,created_at) VALUES (?,?,?,?)");
  const T = today();
  const rent = (key: string, name: string, from: number, to: number, status: string, ago: number, text: string) => {
    const price = CARS.find((c) => c[0] === key)![15]!;
    const [s, e] = [addDays(T, from), addDays(T, to)];
    const r = req.run(newToken(), newRef(), ids[key], "rent", name, `${fold(name).replace(/\W+/g, ".")}@exemple.fr`, "06 00 00 00 10", s, e, null,
      price * rentalDays(s, e), status, iso(ago), iso(ago));
    msg.run(r.lastInsertRowid, "client", text, iso(ago));
  };
  rent("polo", "Julien Faure", 6, 9, "accepted", 3, "Bonjour, je descends du train à 10 h. Est-ce que 10 h 30 vous irait ?");
  rent("polo", "Sarah Lopez", 14, 16, "pending", 0.2, "Bonjour, je cherche une voiture pour un week-end à Annecy. Les pneus conviennent-ils pour la neige ?");
  rent("combi", "Mathieu Colin", 4, 6, "pending", 0.6, "Bonjour, nous partons trois jours dans le Vercors. Est-il possible de le prendre à 8 h ?");
  rent("model3", "Alice Morel", 3, 5, "accepted", 5, "Bonjour, je la prends pour un aller-retour à Rennes.");
  rent("slk", "Pierre Vidal", 8, 12, "accepted", 6, "Bonjour, livraison à la gare possible ?");
  const v = req.run(newToken(), newRef(), ids.focus, "buy", "Nora Haddad", "nora.haddad@exemple.fr", "06 00 00 00 11", null, null, addDays(T, 5), 8500, "pending", iso(0.4), iso(0.4));
  msg.run(v.lastInsertRowid, "client", "Bonjour, la Focus m'intéresse pour mes trajets quotidiens. Seriez-vous d'accord pour 8 500 € ?", iso(0.4));
}

export const newToken = () => randomBytes(18).toString("base64url");
export function newRef() {
  const L = "ABCDEFGHJKLMNPQRSTVWXYZ", b = randomBytes(7);
  const l = (i: number) => L[b[i] % L.length];
  // Même format qu'une plaque : AB-123-CD
  return `${l(0)}${l(1)}-${String(((b[2] << 8) | b[3]) % 999 + 1).padStart(3, "0")}-${l(4)}${l(5)}`;
}
export const searchText = (brand: string, model: string, version: string | null, city: string) =>
  `${fold(`${brand} ${model} ${version ?? ""}`)} @${fold(city)}`;
