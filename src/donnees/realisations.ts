import type { CleService } from "./tarifs";

export type Realisation = {
  slug: string;
  nom: string;
  type: string;
  lieu: string;
  url: string;
  urlAffichee: string;
  resultat: string;
  avant: string;
  apres: string;
  points: string[];
  video: string;
  poster: string;
  services: CleService[];
  metaDescription: string;
};

export const realisations: Realisation[] = [
  {
    slug: "lets-go-drive",
    nom: "Let's Go Drive",
    type: "Site de location de voitures",
    lieu: "Dakar, Sénégal",
    url: "https://letsgodrive.store",
    urlAffichee: "letsgodrive.store",
    resultat: "Les acomptes arrivent automatiquement par Wave.",
    avant: "Les réservations se faisaient sur WhatsApp : des messages, des relances, des dates en double.",
    apres: "Le client choisit sa voiture, ses dates, paie 20 % par Wave ou Orange Money. La date se bloque toute seule.",
    points: [
      "Catalogue de voitures filtrable",
      "Réservation en ligne avec calendrier",
      "Acompte de 20 % par Wave ou Orange Money",
      "Dates bloquées automatiquement",
    ],
    video: "/videos/letsgodrive-devis.mp4",
    poster: "/videos/letsgodrive-devis.jpg",
    services: ["sur-mesure", "pubs-animees"],
    metaDescription:
      "Let's Go Drive, location de voitures à Dakar : réservation en ligne et acompte Wave automatique. Réalisation Midyk Dev.",
  },
  {
    slug: "midyk-wellness",
    nom: "MIDYK Wellness",
    type: "Boutique e-commerce",
    lieu: "France et Sénégal",
    url: "https://midyk-store.com",
    urlAffichee: "midyk-store.com",
    resultat: "Une boutique en ligne et une pub qui explique le produit en 15 secondes.",
    avant: "Un produit innovant, des serviettes lavables, difficile à expliquer avec une simple photo.",
    apres: "Une pub animée montre les 5 couches et « 1 serviette = 500 jetables ». La boutique prend le relais.",
    points: [
      "Vitrine et boutique en ligne",
      "Comptes clients",
      "Pub animée 9:16 de 15 s",
      "Message clé : 1 serviette = 500 jetables",
    ],
    video: "/videos/midyk.mp4",
    poster: "/videos/midyk.jpg",
    services: ["boutiques-e-commerce", "pubs-animees"],
    metaDescription:
      "MIDYK Wellness : boutique e-commerce de serviettes lavables et pub animée de 15 s. Réalisation Midyk Dev.",
  },
  {
    slug: "senludo",
    nom: "SenLudo",
    type: "Jeu mobile en ligne",
    lieu: "Sénégal",
    url: "https://senludo.onrender.com",
    urlAffichee: "senludo.onrender.com",
    resultat: "Le Ludo aux règles sénégalaises, jouable en ligne entre amis.",
    avant: "Le Ludo se joue avec des règles locales que les applis classiques ne respectent pas.",
    apres: "Un jeu sur mobile et en ligne, avec les règles d'ici, et une vidéo qui les explique.",
    points: [
      "Règles sénégalaises du Ludo",
      "Parties en ligne sur mobile",
      "Vidéo des règles en 16:9 et 9:16",
    ],
    video: "/videos/senludo-vertical.mp4",
    poster: "/videos/senludo-vertical.jpg",
    services: ["sur-mesure", "pubs-animees"],
    metaDescription:
      "SenLudo : le jeu de Ludo aux règles sénégalaises, sur mobile et en ligne. Réalisation Midyk Dev.",
  },
];

export function trouverRealisation(slug: string): Realisation | undefined {
  return realisations.find((r) => r.slug === slug);
}
