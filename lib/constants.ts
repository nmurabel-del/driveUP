export const BODIES = {
  citadine: "Citadine", berline: "Berline", break: "Break", suv: "SUV", cabriolet: "Cabriolet", utilitaire: "Utilitaire",
} as const;
export type BodyType = keyof typeof BODIES;

export const FUELS = ["Essence", "Diesel", "Hybride", "Électrique", "GPL"] as const;
export const GEARBOXES = ["Manuelle", "Automatique"] as const;
export const COLORS = ["Blanc", "Gris", "Argent", "Noir", "Bleu", "Rouge", "Vert", "Jaune", "Orange", "Beige", "Marron"] as const;
export const FEATURES = [
  "Climatisation", "GPS", "Bluetooth", "Apple CarPlay / Android Auto", "Caméra de recul", "Régulateur de vitesse",
  "Sièges chauffants", "Toit ouvrant", "Attelage", "Barres de toit", "Siège enfant", "Accès sans clé",
] as const;
export const BRANDS = [
  "Alfa Romeo", "Audi", "BMW", "Citroën", "Cupra", "Dacia", "DS", "Fiat", "Ford", "Honda", "Hyundai", "Jeep", "Kia", "Land Rover",
  "Lexus", "Mazda", "Mercedes-Benz", "MG", "Mini", "Nissan", "Opel", "Peugeot", "Porsche", "Renault", "Seat", "Skoda", "Smart",
  "Suzuki", "Tesla", "Toyota", "Volkswagen", "Volvo",
];
export const CITIES = [
  "Aix-en-Provence", "Amiens", "Angers", "Annecy", "Avignon", "Besançon", "Bordeaux", "Brest", "Caen", "Clermont-Ferrand", "Dijon",
  "Grenoble", "La Rochelle", "Le Havre", "Le Mans", "Lille", "Limoges", "Lyon", "Marseille", "Metz", "Montpellier", "Mulhouse", "Nancy",
  "Nantes", "Nice", "Nîmes", "Orléans", "Paris", "Pau", "Perpignan", "Poitiers", "Reims", "Rennes", "Rouen", "Saint-Étienne",
  "Strasbourg", "Toulon", "Toulouse", "Tours",
];
export const MAX_PHOTOS = 8;
export type Mode = "louer" | "acheter";
