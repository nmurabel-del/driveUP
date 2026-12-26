export const BODIES = {
  citadine: "Citadine", berline: "Berline", break: "Break", suv: "SUV", coupe: "Coupé", cabriolet: "Cabriolet", pickup: "Pick-up", utilitaire: "Minibus et utilitaire",
} as const;
export type BodyType = keyof typeof BODIES;

export const FUELS = ["Essence", "Diesel", "Hybride", "Électrique", "GPL"] as const;
export const GEARBOXES = ["Manuelle", "Automatique"] as const;
export const COLORS = ["Blanc", "Gris", "Argent", "Noir", "Bleu", "Rouge", "Vert", "Jaune", "Orange", "Beige", "Marron"] as const;
export const FEATURES = [
  "Climatisation", "GPS", "Bluetooth", "Apple CarPlay / Android Auto", "Caméra de recul", "Régulateur de vitesse",
  "4 roues motrices", "Toit ouvrant", "Attelage", "Barres de toit", "Chauffeur possible", "Siège enfant", "Accès sans clé",
] as const;
export const BRANDS = [
  "Alfa Romeo", "Audi", "BMW", "Citroën", "Cupra", "Dacia", "DS", "Fiat", "Ford", "Honda", "Hyundai", "Isuzu", "Jeep", "Kia", "Land Rover",
  "Lexus", "Mazda", "Mercedes-Benz", "MG", "Mini", "Mitsubishi", "Nissan", "Opel", "Peugeot", "Porsche", "Renault", "Seat", "Skoda", "Smart",
  "Suzuki", "Tesla", "Toyota", "Volkswagen", "Volvo",
];
export const CITIES = [
  "Brazzaville", "Djambala", "Dolisie", "Ewo", "Gamboma", "Impfondo", "Kinkala", "Kintélé", "Madingou", "Makoua", "Mossendjo", "Nkayi",
  "Ouesso", "Owando", "Oyo", "Pointe-Noire", "Sibiti",
];
/** Limites de prix, en francs CFA. */
export const LIMITS = { rent: [1_000, 2_000_000], deposit: [0, 20_000_000], sale: [100_000, 1_000_000_000] } as const;
export const MAX_PHOTOS = 8;
export type Mode = "louer" | "acheter";

export const COLOR_HEX: Record<string, string> = {
  Blanc: "#F6F6F4", Gris: "#7D8086", Argent: "#C4C8CC", Noir: "#1C1D1F", Bleu: "#2459B8", Rouge: "#C2261F",
  Vert: "#2F6B4C", Jaune: "#F0BE1E", Orange: "#F26A1B", Beige: "#D2C4A6", Marron: "#6E4C35",
};
export const SOLD = "Marquer cette voiture vendue ? Elle quittera les recherches et les demandes en attente seront déclinées.";
