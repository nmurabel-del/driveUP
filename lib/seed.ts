import type { Database } from "better-sqlite3";
import { randomBytes } from "node:crypto";
import { addDays, fold, rentalDays, today } from "./format";
import { hashPassword } from "./password";
import photos from "./seed-photos.json";

/* Données de démonstration : personnes, annonces et avis sont fictifs. */

const USERS = [
  ["particulier", "Grâce Mabiala", null, "demo@driveup.fr", "06 000 00 01", "Brazzaville", "Je loue mes voitures quand je ne m'en sers pas, surtout en semaine. Remise des clés à Bacongo ou à l'aéroport Maya-Maya."],
  ["pro", "Destin Loemba", "Garage du Fleuve", "pro@driveup.fr", "05 000 00 02", "Pointe-Noire", "Garage familial. Toutes nos occasions sont révisées et vendues avec leurs papiers en règle."],
  ["particulier", "Merveille Ngoma", null, "merveille@exemple.cg", "06 000 00 03", "Dolisie", "Disponible soir et week-end, réponse rapide."],
  ["pro", "Rodrigue Itoua", "Mobilité Plateau", "contact@plateau.exemple.cg", "05 000 00 04", "Brazzaville", "Location courte et longue durée, avec ou sans chauffeur. Livraison possible à l'aéroport."],
  ["particulier", "Prince Makosso", null, "prince@exemple.cg", "06 000 00 05", "Pointe-Noire", null],
  ["pro", "Bienvenu Samba", "Océan Auto", "contact@ocean.exemple.cg", "05 000 00 06", "Pointe-Noire", "Voitures d'occasion et 4x4, spécialiste Toyota."],
] as const;

type S = [key: string, owner: number, brand: string, model: string, version: string, year: number, km: number, fuel: string, gearbox: string,
  body: string, seats: number, doors: number, power: number, color: string, city: string, rent: number | null, deposit: number | null,
  sale: number | null, features: string[], description: string];
const AC = "Climatisation", BT = "Bluetooth", CP = "Apple CarPlay / Android Auto", CAM = "Caméra de recul", REG = "Régulateur de vitesse",
  GPS = "GPS", QUATRE = "4 roues motrices", CHAUF = "Chauffeur possible", TOIT = "Toit ouvrant", ATT = "Attelage", BAR = "Barres de toit", KEY = "Accès sans clé", KID = "Siège enfant";

const CARS: S[] = [
  ["lc80", 1, "Toyota", "Land Cruiser", "80 Diesel 4.2", 1997, 312000, "Diesel", "Manuelle", "suv", 7, 5, 160, "Vert", "Brazzaville", 90000, 300000, null, [AC, QUATRE, BAR, CHAUF], "Elle passe partout, même en pleine saison des pluies. Snorkel, galerie et pneus tout-terrain.\n\nIdéale pour les Plateaux ou la réserve de Lésio-Louna. Remise des clés à Bacongo."],
  ["hiace", 1, "Toyota", "Hiace", "2.5 D-4D 14 places", 2010, 228000, "Diesel", "Manuelle", "utilitaire", 14, 4, 102, "Vert", "Brazzaville", 70000, 200000, null, [AC, BT, CHAUF], "Pour un mariage, une équipe ou une sortie d'église. Sièges en bon état, grand coffre.\n\nChauffeur sur demande pour les trajets vers Kinkala ou Oyo."],
  ["hilux", 2, "Toyota", "Hilux", "GR Sport 2.8 4x4", 2022, 38500, "Diesel", "Automatique", "pickup", 5, 4, 204, "Noir", "Pointe-Noire", 95000, 400000, 27500000, [AC, GPS, BT, CP, CAM, REG, QUATRE, ATT], "Double cabine en excellent état, benne protégée.\n\nEntretien suivi au garage. À louer pour vos chantiers ou à vendre."],
  ["prado", 4, "Toyota", "Land Cruiser Prado", "150 VX 2.8", 2019, 74200, "Diesel", "Automatique", "suv", 7, 5, 177, "Noir", "Brazzaville", 100000, 400000, null, [AC, GPS, BT, CP, CAM, REG, QUATRE, CHAUF], "Sept places, climatisation avant et arrière. Pour vos missions, vos délégations ou la famille.\n\nLivraison à l'aéroport Maya-Maya, avec ou sans chauffeur."],
  ["corolla", 1, "Toyota", "Corolla", "1.8 Berline", 2020, 49800, "Essence", "Automatique", "berline", 5, 4, 140, "Blanc", "Brazzaville", 35000, 100000, 11500000, [AC, BT, CP, CAM, REG], "Sobre, fiable et bien climatisée. Parfaite pour circuler entre Poto-Poto, Moungali et le centre-ville.\n\nPapiers en règle."],
  ["polo", 5, "Volkswagen", "Polo", "1.2 TSI Lounge", 2017, 68200, "Essence", "Manuelle", "citadine", 5, 5, 90, "Bleu", "Pointe-Noire", 25000, 75000, null, [AC, BT, REG], "Petite et facile à garer, même au Grand Marché.\n\nRemise des clés près de la Côte Sauvage."],
  ["rav4", 6, "Toyota", "RAV4", "Hybride 2.5", 2021, 41500, "Hybride", "Automatique", "suv", 5, 5, 218, "Gris", "Pointe-Noire", 60000, 200000, 19800000, [AC, GPS, BT, CP, CAM, REG, BAR], "Spacieux et peu gourmand, autour de 6 L aux 100.\n\nEntretien suivi, une seule main au Congo."],
  ["lc100", 3, "Toyota", "Land Cruiser", "100 VX", 2005, 241000, "Diesel", "Automatique", "suv", 7, 5, 204, "Blanc", "Dolisie", 80000, 300000, 13500000, [AC, REG, QUATRE, ATT, CHAUF], "Solide et confortable pour les longues distances. Elle connaît bien la forêt du Mayombe.\n\nPneus neufs."],
  ["classee", 2, "Mercedes-Benz", "Classe E", "E 280 Avantgarde", 2008, 176000, "Essence", "Automatique", "berline", 5, 4, 231, "Noir", "Pointe-Noire", 50000, 150000, 7200000, [AC, BT, REG, CHAUF], "Très belle présentation, intérieur cuir. Souvent demandée pour les mariages.\n\nRévisée au garage, garantie 3 mois à l'achat."],
  ["w124", 1, "Mercedes-Benz", "300 D", "Turbo 4MATIC", 1990, 298000, "Diesel", "Automatique", "berline", 5, 4, 147, "Beige", "Brazzaville", null, null, 3200000, [AC, QUATRE], "Une ancienne robuste et bien entretenue, moteur sain.\n\nVendue avec un lot de pièces de rechange."],
  ["prado120", 6, "Toyota", "Land Cruiser Prado", "120 VX", 2008, 198000, "Essence", "Automatique", "suv", 7, 5, 249, "Argent", "Pointe-Noire", 65000, 250000, 10900000, [AC, BT, QUATRE, ATT], "Sept places et une mécanique connue de tous les garages du pays.\n\nDisponible tout de suite."],
  ["classes", 4, "Mercedes-Benz", "Classe S", "S 500 4MATIC", 2021, 32400, "Essence", "Automatique", "berline", 5, 4, 435, "Noir", "Brazzaville", 250000, 1000000, null, [AC, GPS, BT, CP, CAM, REG, KEY, TOIT, CHAUF], "Pour une cérémonie ou accueillir un invité. Chauffeur en tenue sur demande.\n\nRéservez quelques jours à l'avance."],
  ["accent", 5, "Hyundai", "Accent", "1.4 Blue", 2018, 59400, "Essence", "Manuelle", "berline", 5, 4, 100, "Noir", "Pointe-Noire", 25000, 75000, 5900000, [AC, BT, REG], "Simple, propre et économique, pour quelques jours ou pour travailler.\n\nVisible au quartier Mpita."],
  ["wrangler", 3, "Jeep", "Wrangler", "Unlimited Sahara", 2016, 78100, "Diesel", "Automatique", "suv", 5, 5, 200, "Rouge", "Dolisie", 85000, 300000, null, [AC, GPS, BT, REG, QUATRE, ATT], "Quatre roues motrices et toit démontable, prête pour les pistes du Niari.\n\nPrise en main d'un quart d'heure au départ."],
  ["focus", 1, "Ford", "Focus", "1.0 EcoBoost Titanium", 2016, 87300, "Essence", "Manuelle", "citadine", 5, 5, 125, "Gris", "Brazzaville", 28000, 80000, 4800000, [AC, BT, REG, ATT], "Agréable sur la route, avec un vrai coffre. Quelques traces de stationnement sur le pare-chocs arrière.\n\nVisible à Talangaï."],
  ["expedition", 4, "Ford", "Expedition", "3.5 V6 Limited", 2019, 66300, "Essence", "Automatique", "suv", 7, 5, 375, "Blanc", "Brazzaville", 110000, 400000, null, [AC, GPS, BT, CP, CAM, REG, KEY, ATT, KID], "Sept vraies places et un coffre immense, pour les grandes familles et les groupes.\n\nSiège enfant (9 à 18 kg) prêté sur demande."],
  ["evoque", 2, "Land Rover", "Range Rover Evoque", "SD4 Dynamic", 2014, 102400, "Diesel", "Automatique", "suv", 4, 3, 190, "Blanc", "Pointe-Noire", null, null, 12900000, [AC, GPS, BT, CAM, REG, TOIT, QUATRE], "Version trois portes. Distribution vérifiée, quatre pneus neufs.\n\nVisible au garage du mardi au samedi."],
  ["serie3", 2, "BMW", "Série 3", "320d M Sport", 2017, 94600, "Diesel", "Automatique", "berline", 5, 4, 190, "Blanc", "Pointe-Noire", null, null, 13800000, [AC, GPS, BT, CAM, REG], "Berline routière en très bon état, carnet complet.\n\nGarantie 6 mois."],
  ["classeg", 4, "Mercedes-Benz", "Classe G", "350 d", 2016, 71200, "Diesel", "Automatique", "suv", 5, 5, 245, "Argent", "Brazzaville", 180000, 800000, 52000000, [AC, GPS, BT, CAM, REG, TOIT, QUATRE, ATT, CHAUF], "Révision complète faite cette année. Très demandé le week-end.\n\nPensez à réserver tôt."],
  ["a5", 5, "Audi", "A5 Sportback", "2.0 TDI S line", 2014, 118500, "Diesel", "Automatique", "berline", 5, 5, 177, "Bleu", "Pointe-Noire", 45000, 150000, 8700000, [AC, GPS, BT, REG], "Confortable sur la nationale, consommation autour de 5,5 L.\n\nVendue ou louée, au choix."],
  ["i30", 6, "Hyundai", "i30 N", "Performance 275", 2019, 52600, "Essence", "Manuelle", "citadine", 5, 5, 275, "Rouge", "Pointe-Noire", null, null, 14500000, [AC, GPS, BT, CP, CAM, REG, KEY], "Compacte sportive entièrement d'origine.\n\nEssai possible sur rendez-vous."],
  ["serie4", 2, "BMW", "Série 4 Coupé", "430i M Sport", 2017, 72800, "Essence", "Automatique", "coupe", 4, 2, 252, "Bleu", "Pointe-Noire", 65000, 250000, 15900000, [AC, GPS, BT, REG], "Un coupé élégant et facile au quotidien. Louez-le trois jours avant de vous décider.\n\nRévision récente."],
  ["slk", 4, "Mercedes-Benz", "SLK", "200 Pack AMG", 2015, 58700, "Essence", "Automatique", "cabriolet", 2, 2, 184, "Rouge", "Brazzaville", 90000, 350000, null, [AC, GPS, BT, REG], "La corniche en fin d'après-midi, toit ouvert. Il se replie en vingt secondes environ.\n\nPour un anniversaire ou une sortie à Kintélé."],
];

const REVIEWS: [car: string, author: string, rating: number, comment: string, daysAgo: number][] = [
  ["lc80", "Christ M.", 5, "Aller-retour à Djambala sous la pluie, aucun souci. Je recommande.", 18],
  ["lc80", "Ornella B.", 5, "Très arrangeante sur l'heure de retour, voiture propre.", 47],
  ["hiace", "Famille Nkounkou", 5, "Parfait pour le mariage de ma sœur, tout le monde est monté.", 21],
  ["hiace", "Juste O.", 4, "Bon véhicule, prévoir un peu de temps pour charger les bagages.", 39],
  ["corolla", "Nadège K.", 4, "Tout s'est bien passé. Le plein n'était pas complet au départ, mais c'était noté.", 80],
  ["prado", "Yannick E.", 5, "Chauffeur ponctuel et voiture impeccable pour trois jours de mission.", 12],
  ["polo", "Laure P.", 5, "Idéale en ville, clés remises en cinq minutes.", 15],
  ["rav4", "Stève G.", 4, "Confortable et vraiment économe.", 28],
  ["lc100", "Dieuveil T.", 5, "Le Mayombe sans stress. Merci.", 51],
  ["classee", "Prisca L.", 5, "Magnifique pour la cérémonie, décorée avec soin.", 33],
  ["slk", "Hardy N.", 5, "Un beau samedi sur la corniche.", 60],
  ["expedition", "Famille Oba", 5, "Énorme coffre, siège enfant déjà installé.", 44],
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
    const r = req.run(newToken(), newRef(), ids[key], "rent", name, `${fold(name).replace(/\W+/g, ".")}@exemple.cg`, "06 000 00 10", s, e, null,
      price * rentalDays(s, e), status, iso(ago), iso(ago));
    msg.run(r.lastInsertRowid, "client", text, iso(ago));
  };
  rent("hiace", "Christelle Bouanga", -2, 3, "accepted", 6, "Bonjour, c'est pour une délégation qui arrive de Pointe-Noire. Un chauffeur est-il possible ?");
  rent("lc80", "Fabrice Okemba", 6, 9, "accepted", 3, "Bonjour, j'atterris à Maya-Maya à 10 h. Est-ce que 10 h 30 vous irait ?");
  rent("lc80", "Sandra Massamba", 14, 16, "pending", 0.2, "Bonjour, nous allons à Djambala en famille. La piste est-elle praticable avec cette voiture ?");
  rent("corolla", "Exaucé Mpassi", 4, 6, "pending", 0.6, "Bonjour, je peux venir la chercher à Bacongo à 8 h ?");
  rent("rav4", "Aline Tchicaya", 3, 5, "accepted", 5, "Bonjour, je la prends pour un aller-retour à Dolisie.");
  rent("slk", "Pierre Ondongo", 8, 12, "accepted", 6, "Bonjour, livraison au centre-ville possible ?");
  const v = req.run(newToken(), newRef(), ids.focus, "buy", "Nora Malonga", "nora.malonga@exemple.cg", "06 000 00 11", null, null, addDays(T, 5), 4500000, "pending", iso(0.4), iso(0.4));
  msg.run(v.lastInsertRowid, "client", "Bonjour, la Focus m'intéresse pour mes trajets quotidiens. Seriez-vous d'accord pour 4 500 000 FCFA ?", iso(0.4));
  // Une vente conclue et une location notée par son propriétaire, pour montrer les étiquettes.
  d.prepare("UPDATE cars SET status = 'sold' WHERE id = ?").run(ids.w124);
  d.prepare("UPDATE cars SET rented_until = ? WHERE id = ?").run(addDays(T, 2), ids.prado120);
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
