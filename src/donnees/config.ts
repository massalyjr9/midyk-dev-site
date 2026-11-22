// Coordonnées et réglages généraux du site, regroupés dans un seul fichier.

export const contact = {
  whatsappAffiche: "+33 7 49 90 89 15",
  whatsappNumero: "33749908915",
  email: "idrissamassaly09@gmail.com",
  tiktok: "midyk.dev",
  // Laisser vide tant que le compte n'existe pas : le lien reste masqué.
  instagram: "",
};

export function lienWhatsapp(message = "Salut Midyk Dev, je voudrais un devis pour "): string {
  return `https://wa.me/${contact.whatsappNumero}?text=${encodeURIComponent(message)}`;
}

export const lienTiktok = `https://www.tiktok.com/@${contact.tiktok}`;
export const lienInstagram = contact.instagram
  ? `https://www.instagram.com/${contact.instagram}`
  : "";

export const site = {
  nom: "Midyk Dev",
  urlParDefaut: "https://midyk.dev",
  promesse: "Tu as un produit ? Je le fais vendre en ligne.",
  description:
    "Pubs produits animées pour TikTok et Reels, sites vitrines, boutiques e-commerce avec paiement Wave et Orange Money. Midyk Dev, Lyon, France et Sénégal.",
  ville: "Lyon",
  pays: "FR",
  // Passer à true quand les mentions légales sont complètes : le site devient indexable.
  mentionsCompletes: false,
};

export const urlSite = (process.env.NEXT_PUBLIC_URL_SITE || site.urlParDefaut).replace(/\/$/, "");
