"use client";

// Panier devis : le visiteur ajoute un ou plusieurs services, puis envoie une seule demande.
// Le contenu est gardé dans le navigateur du visiteur, pour le retrouver d'une page à l'autre.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { tarifsFcfa, type CleService } from "@/donnees/tarifs";

const CLE_STOCKAGE = "midyk-panier-devis";

type Panier = {
  cles: CleService[];
  ouvert: boolean;
  ajouter: (cle: CleService) => void;
  retirer: (cle: CleService) => void;
  basculer: (cle: CleService) => void;
  contient: (cle: CleService) => boolean;
  vider: () => void;
  ouvrir: () => void;
  fermer: () => void;
  totalFcfa: number;
};

const ContextePanier = createContext<Panier | null>(null);

export function usePanier(): Panier {
  const panier = useContext(ContextePanier);
  if (!panier) throw new Error("usePanier doit être utilisé dans PanierProvider");
  return panier;
}

function lire(): CleService[] {
  try {
    const brut = window.localStorage.getItem(CLE_STOCKAGE);
    const liste = brut ? (JSON.parse(brut) as string[]) : [];
    return liste.filter((c): c is CleService => c in tarifsFcfa);
  } catch {
    return [];
  }
}

export default function PanierProvider({ children }: { children: React.ReactNode }) {
  const [cles, setCles] = useState<CleService[]>([]);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => setCles(lire()), []);

  const enregistrer = useCallback((liste: CleService[]) => {
    setCles(liste);
    try {
      window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(liste));
    } catch {
      // Stockage indisponible (navigation privée) : le panier reste valable pour cette page.
    }
  }, []);

  const valeur = useMemo<Panier>(
    () => ({
      cles,
      ouvert,
      ajouter: (cle) => !cles.includes(cle) && enregistrer([...cles, cle]),
      retirer: (cle) => enregistrer(cles.filter((c) => c !== cle)),
      basculer: (cle) => enregistrer(cles.includes(cle) ? cles.filter((c) => c !== cle) : [...cles, cle]),
      contient: (cle) => cles.includes(cle),
      vider: () => enregistrer([]),
      ouvrir: () => setOuvert(true),
      fermer: () => setOuvert(false),
      totalFcfa: cles.reduce((somme, c) => somme + tarifsFcfa[c], 0),
    }),
    [cles, ouvert, enregistrer],
  );

  return <ContextePanier.Provider value={valeur}>{children}</ContextePanier.Provider>;
}
