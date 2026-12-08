"use client";

// Décide si la 3D s'affiche, puis charge la toile WebGL après le reste de la page.
// Sans 3D (WebGL absent, connexion lente, « réduire les animations »), chaque section
// garde sa version simple : vidéo dans un cadre, icônes, ticket en HTML.

import { createContext, useContext, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { peutAfficher3D, quandLibre } from "@/lib/capacites";

const Toile = dynamic(() => import("./vues").then((m) => m.Toile), { ssr: false });

export const VueCarrousel = dynamic(() => import("./vues").then((m) => m.VueCarrousel), { ssr: false });
export const VueFiche = dynamic(() => import("./vues").then((m) => m.VueFiche), { ssr: false });
export const VueTelephoneHero = dynamic(() => import("./vues").then((m) => m.VueTelephoneHero), { ssr: false });
export const VueReservation = dynamic(() => import("./vues").then((m) => m.VueReservation), { ssr: false });

const Actif3D = createContext(false);

export function useActif3D() {
  return useContext(Actif3D);
}

export default function Contexte3D({ children }: { children: React.ReactNode }) {
  const source = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState(false);

  useEffect(() => {
    if (!peutAfficher3D()) return;
    const annuler = quandLibre(() => setActif(true));
    return () => {
      annuler();
      delete document.documentElement.dataset.trois;
    };
  }, []);

  return (
    <Actif3D.Provider value={actif}>
      <div ref={source} className="accueil">
        {children}
      </div>
      {actif && <Toile source={source} />}
    </Actif3D.Provider>
  );
}
