"use client";

import { usePanier } from "@/lib/panierDevis";
import type { CleService } from "@/donnees/tarifs";

export default function BoutonAjouterDevis({ cle }: { cle: CleService }) {
  const panier = usePanier();
  const dedans = panier.contient(cle);
  return (
    <button
      type="button"
      className={`bouton ${dedans ? "bouton-contour" : "bouton-plein"}`}
      style={{ width: "100%" }}
      onClick={() => (dedans ? panier.ouvrir() : (panier.ajouter(cle), panier.ouvrir()))}
    >
      {dedans ? "✓ Dans ton devis, voir le panier" : "Ajouter au devis"}
    </button>
  );
}
