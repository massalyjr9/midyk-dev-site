// Tous les prix du site sont ici. Modifier uniquement les montants en FCFA :
// les euros sont calculés au taux fixe.

export const TAUX_EURO_FCFA = 655.957;

export type CleService =
  | "pubs-animees"
  | "sites-vitrines"
  | "boutiques-e-commerce"
  | "sur-mesure"
  | "animations";

export const tarifsFcfa: Record<CleService, number> = {
  "pubs-animees": 50_000,
  "sites-vitrines": 50_000,
  "boutiques-e-commerce": 200_000,
  "sur-mesure": 300_000,
  animations: 70_000,
};

const formatNombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 50000 -> "50 000" (espaces simples, lisibles partout) */
export function formaterFcfa(montant: number): string {
  return formatNombre.format(montant).replace(/\s/g, " ");
}

export function enEuros(montantFcfa: number): number {
  return Math.round(montantFcfa / TAUX_EURO_FCFA);
}

/** "50 000 FCFA (environ 76 €)" */
export function prixComplet(cle: CleService): string {
  const fcfa = tarifsFcfa[cle];
  return `${formaterFcfa(fcfa)} FCFA (environ ${enEuros(fcfa)} €)`;
}
