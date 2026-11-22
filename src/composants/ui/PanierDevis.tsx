"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { usePanier } from "@/lib/panierDevis";
import { allerA } from "@/lib/defilement";
import { trouverService } from "@/donnees/services";
import { enEuros, formaterFcfa, tarifsFcfa } from "@/donnees/tarifs";
import IconeService from "./IconeService";

/** Bouton de l'en-tête : « Devis » avec le nombre de services ajoutés. */
export function BoutonPanier() {
  const { cles, ouvrir } = usePanier();
  return (
    <button type="button" className="bouton bouton-plein bouton-panier" onClick={ouvrir} aria-haspopup="dialog">
      Devis
      {cles.length > 0 && (
        <span className="pastille-nombre" aria-label={`${cles.length} service${cles.length > 1 ? "s" : ""}`}>
          {cles.length}
        </span>
      )}
    </button>
  );
}

/** Tiroir du panier devis, ouvert depuis l'en-tête. */
export default function PanierDevis() {
  const { cles, ouvert, fermer, retirer, totalFcfa } = usePanier();
  const router = useRouter();
  const chemin = usePathname();
  const tiroir = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    tiroir.current?.focus();
    const echap = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert, fermer]);

  function demander() {
    fermer();
    if (chemin === "/") allerA("contact");
    else router.push("/#contact");
  }

  return (
    <div className="panier-fond" data-ouvert={ouvert ? "oui" : "non"} onClick={fermer} aria-hidden={!ouvert}>
      <div
        ref={tiroir}
        className="panier"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titre-panier"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        inert={!ouvert}
      >
        <div className="panier-tete">
          <h2 id="titre-panier">Ton devis</h2>
          <button type="button" className="bouton-fermer" onClick={fermer} aria-label="Fermer le panier devis">
            ✕
          </button>
        </div>

        {cles.length === 0 ? (
          <div className="panier-vide">
            <p>Ton devis est vide.</p>
            <p className="chapeau">Ajoute un ou plusieurs services, puis envoie une seule demande.</p>
            <Link href="/#services" className="bouton bouton-contour" onClick={fermer}>
              Voir les services
            </Link>
          </div>
        ) : (
          <>
            <ul className="panier-liste">
              {cles.map((cle) => {
                const s = trouverService(cle)!;
                return (
                  <li key={cle}>
                    <span className="panier-icone">
                      <IconeService cle={cle} />
                    </span>
                    <span className="panier-nom">
                      {s.titre}
                      <small>dès {formaterFcfa(tarifsFcfa[cle])} FCFA</small>
                    </span>
                    <button type="button" className="lien-retirer" onClick={() => retirer(cle)} aria-label={`Retirer ${s.titre}`}>
                      Retirer
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="panier-total">
              <span>Total à partir de</span>
              <strong>
                {formaterFcfa(totalFcfa)} FCFA
                <small>environ {enEuros(totalFcfa)} €</small>
              </strong>
            </div>
            <p className="panier-note">Le devis final dépend de ton projet. Il est gratuit et sans engagement.</p>
            <button type="button" className="bouton bouton-plein" onClick={demander} style={{ width: "100%" }}>
              Demander mon devis
            </button>
          </>
        )}
      </div>
    </div>
  );
}
