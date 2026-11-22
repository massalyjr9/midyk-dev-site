import { services } from "./services";
import { formaterFcfa, tarifsFcfa } from "./tarifs";

export type LigneTicket = {
  libelle: string;
  valeur: string;
  /** Page du service, ou ancre de l'accueil (commence par #) */
  lien: string;
  groupe: "services" | "total";
};

export const lignesTicket: LigneTicket[] = [
  ...services.map<LigneTicket>((s) => ({
    libelle: s.titreCourt.toUpperCase(),
    valeur: `${formaterFcfa(tarifsFcfa[s.cle])} F`,
    lien: `/services/${s.cle}`,
    groupe: "services",
  })),
  { libelle: "TOTAL", valeur: "TON DEVIS", lien: "#contact", groupe: "total" },
];
