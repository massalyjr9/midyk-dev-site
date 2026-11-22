import type { CleService } from "./tarifs";

export type Service = {
  cle: CleService;
  titre: string;
  titreCourt: string;
  phrase: string;
  exemple: string;
  pourQui: string;
  accroche: string;
  benefices: string[];
  livrables: string[];
  delai: string;
  /** Ce qui est inclus, affiché en pastilles sur la fiche produit */
  inclus: string[];
  /** Nom de l'objet 3D, affiché sur le carrousel */
  objet: string;
  realisationLiee?: string;
  metaDescription: string;
};

export const services: Service[] = [
  {
    cle: "pubs-animees",
    titre: "Publicités produits animées",
    titreCourt: "Pubs animées",
    phrase: "Ton produit devient une vidéo qui arrête le scroll sur TikTok, Reels et Shorts.",
    exemple: "Exemple : la pub MIDYK Wellness, 15 s, aux couleurs de la marque.",
    pourQui: "Tous ceux qui vendent un produit, physique ou digital.",
    accroche: "Une pub qui bouge vend plus qu'une photo qui dort.",
    benefices: [
      "Tes clients comprennent ton produit en quelques secondes.",
      "Une vidéo à tes couleurs, reconnaissable dans le fil.",
      "Prête à poster ou à booster en publicité payante.",
    ],
    livrables: [
      "Vidéo 9:16 pour TikTok, Reels et Shorts",
      "Formats 1:1 et 4:5 pour Instagram et Facebook sur demande",
      "Fichier MP4 léger, sans filigrane après paiement",
      "Textes et appel à l'action calés sur ton offre",
    ],
    delai: "3 à 7 jours selon la durée",
    inclus: ["TikTok", "Reels", "Shorts", "9:16", "1:1 et 4:5"],
    objet: "Le téléphone",
    realisationLiee: "midyk-wellness",
    metaDescription:
      "Pubs produits animées en motion design pour TikTok, Reels et Shorts, aux couleurs de ta marque. À partir de 50 000 FCFA.",
  },
  {
    cle: "sites-vitrines",
    titre: "Sites vitrines",
    titreCourt: "Sites vitrines",
    phrase: "Un site rapide et soigné qui présente ton activité et fait venir les demandes.",
    exemple: "Exemple : une page claire avec ton offre, tes avis et un bouton WhatsApp.",
    pourQui: "Petits commerces, indépendants, prestataires.",
    accroche: "Tes clients te cherchent. Ils doivent te trouver, et te contacter.",
    benefices: [
      "Une adresse sérieuse à mettre dans ta bio TikTok et Instagram.",
      "Les demandes arrivent directement sur WhatsApp ou par e-mail.",
      "Rapide sur mobile, même en 3G.",
    ],
    livrables: [
      "Site d'une à cinq pages, adapté au mobile",
      "Bouton WhatsApp et formulaire de contact",
      "Référencement de base sur Google",
      "Mise en ligne et nom de domaine accompagnés",
    ],
    delai: "1 à 2 semaines",
    inclus: ["Rapide sur mobile", "Bouton WhatsApp", "Google"],
    objet: "L'ordinateur",
    metaDescription:
      "Création de sites vitrines rapides et soignés pour commerces et indépendants, en France et au Sénégal. À partir de 50 000 FCFA.",
  },
  {
    cle: "boutiques-e-commerce",
    titre: "Boutiques e-commerce",
    titreCourt: "E-commerce",
    phrase: "Catalogue, panier, comptes clients et paiement Wave, Orange Money ou carte.",
    exemple: "Exemple : la boutique MIDYK Wellness, avec comptes clients.",
    pourQui: "Marques et boutiques qui vendent en ligne.",
    accroche: "Ta boutique vend même quand tu dors.",
    benefices: [
      "Tes clients commandent et paient sans t'écrire.",
      "Paiement par Wave, Orange Money ou carte bancaire.",
      "Tu gères produits et commandes toi-même.",
    ],
    livrables: [
      "Catalogue avec photos, variantes et stock",
      "Panier, commande et comptes clients",
      "Paiement en ligne Wave, Orange Money, carte",
      "Espace d'administration simple",
    ],
    delai: "2 à 4 semaines",
    inclus: ["Wave", "Orange Money", "Carte", "Comptes clients"],
    objet: "Le sac boutique",
    realisationLiee: "midyk-wellness",
    metaDescription:
      "Boutiques e-commerce avec paiement Wave, Orange Money et carte bancaire. Catalogue, panier, comptes clients. À partir de 200 000 FCFA.",
  },
  {
    cle: "sur-mesure",
    titre: "Sites et applications sur mesure",
    titreCourt: "Sur mesure",
    phrase: "Réservation, acompte en ligne, calendrier, espace client et back-office.",
    exemple: "Exemple : Let's Go Drive, l'acompte Wave arrive tout seul.",
    pourQui: "Agences de location, prestataires à réservation, startups.",
    accroche: "Ton site de réservation, avec l'acompte Wave automatique.",
    benefices: [
      "Plus de réservations perdues dans les messages WhatsApp.",
      "L'acompte est payé avant que tu bloques la date.",
      "Le calendrier se met à jour tout seul.",
    ],
    livrables: [
      "Réservation en ligne avec calendrier",
      "Acompte par Wave ou Orange Money",
      "Espace client et back-office",
      "Notifications par e-mail ou WhatsApp",
    ],
    delai: "3 à 6 semaines",
    inclus: ["Réservation", "Calendrier", "Acompte", "Espace client"],
    objet: "Le tableau de bord",
    realisationLiee: "lets-go-drive",
    metaDescription:
      "Sites et applications sur mesure : réservation en ligne, acompte Wave automatique, calendrier, espace client. À partir de 300 000 FCFA.",
  },
  {
    cle: "animations",
    titre: "Animations pour sites et applications",
    titreCourt: "Animations",
    phrase: "Des micro-interactions qui distinguent ton site d'un modèle Shopify ou Wix.",
    exemple: "Exemple : le smartphone et le ticket 3D de ce site, que tu peux toucher.",
    pourQui: "Clients d'un site vitrine, d'une boutique ou d'un site sur mesure.",
    accroche: "Les gens se souviennent d'un site qui bouge bien.",
    benefices: [
      "Ton site ne ressemble pas à celui du concurrent.",
      "Les animations guident vers le bouton qui compte.",
      "Fluides, légères, et coupées si le visiteur le demande.",
    ],
    livrables: [
      "Animations d'entrée et de défilement",
      "Micro-interactions sur boutons et formulaires",
      "Objets 3D interactifs légers",
      "Respect du réglage « réduire les animations »",
    ],
    delai: "1 à 3 semaines",
    inclus: ["3D", "Défilement", "Micro-interactions"],
    objet: "La forme vivante",
    metaDescription:
      "Animations et micro-interactions pour sites et applications : 3D légère, défilement, boutons. À partir de 70 000 FCFA.",
  },
];

export function trouverService(cle: string): Service | undefined {
  return services.find((s) => s.cle === cle);
}
