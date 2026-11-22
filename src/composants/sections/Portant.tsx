"use client";

// Services présentés comme des articles de boutique : ils pendent à un portant,
// un clic ouvre la fiche produit (objet 3D, prix, inclus, « Ajouter au devis »).

import { useEffect, useState } from "react";
import Link from "next/link";
import { VueFiche, useActif3D } from "@/composants/3d/Contexte3D";
import IconeService from "@/composants/ui/IconeService";
import { EVENEMENT_SERVICE } from "./HeroCarrousel";
import { services } from "@/donnees/services";
import { enEuros, formaterFcfa, tarifsFcfa, type CleService } from "@/donnees/tarifs";
import { usePanier } from "@/lib/panierDevis";
import { allerA } from "@/lib/defilement";

export default function Portant() {
  const actif3D = useActif3D();
  const panier = usePanier();
  const [choisi, setChoisi] = useState<CleService>(services[0].cle);

  useEffect(() => {
    const surChoix = (e: Event) => {
      const cle = (e as CustomEvent<string>).detail;
      if (services.some((s) => s.cle === cle)) setChoisi(cle as CleService);
    };
    window.addEventListener(EVENEMENT_SERVICE, surChoix);
    return () => window.removeEventListener(EVENEMENT_SERVICE, surChoix);
  }, []);

  const service = services.find((s) => s.cle === choisi)!;
  const index = services.indexOf(service);
  const fcfa = tarifsFcfa[service.cle];
  const dansDevis = panier.contient(service.cle);

  return (
    <section className="section" id="services" aria-labelledby="titre-services">
      <div className="conteneur">
        <span className="surtitre" data-revele>
          Services
        </span>
        <h2 id="titre-services" data-revele>
          Des solutions complètes pour booster tes ventes.
        </h2>
        <p className="chapeau" data-revele>
          Choisis un article sur le portant. Ajoute-le à ton devis, puis envoie une seule demande.
        </p>

        <div className="portant" role="tablist" aria-label="Services">
          <span className="portant-barre" aria-hidden="true" />
          {services.map((s, i) => (
            <button
              key={s.cle}
              type="button"
              role="tab"
              aria-selected={s.cle === choisi}
              aria-controls="fiche"
              className="article"
              style={{ ["--retard" as string]: `${-i * 0.7}s` }}
              onClick={() => {
                setChoisi(s.cle);
                if (window.innerWidth < 960) allerA("fiche");
              }}
            >
              <svg className="cintre" viewBox="0 0 80 40" aria-hidden="true">
                <path d="M40 4a5 5 0 1 1 5 5c-3 0-5 2-5 5v2L6 34h68L40 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="etiquette-article">
                <span className="etiquette-trou" aria-hidden="true" />
                <span className="etiquette-icone">
                  <IconeService cle={s.cle} />
                </span>
                <span className="etiquette-numero">Article 0{i + 1}</span>
                <span className="etiquette-nom">{s.titreCourt}</span>
                <span className="etiquette-prix">{formaterFcfa(tarifsFcfa[s.cle])} F</span>
                {panier.contient(s.cle) && <span className="etiquette-ajoute">Dans ton devis</span>}
              </span>
            </button>
          ))}
        </div>

        <div className="fiche" id="fiche" role="tabpanel" aria-labelledby="titre-fiche">
          <div className="fiche-objet">
            <div className="fiche-icone repli-3d">
              <IconeService cle={service.cle} />
            </div>
            {actif3D && <VueFiche cle={service.cle} className="vue-3d" />}
            <p className="fiche-objet-nom">{service.objet}</p>
          </div>
          <div className="fiche-texte" key={service.cle}>
            <span className="surtitre">Article 0{index + 1}</span>
            <h3 id="titre-fiche">{service.titre}</h3>
            <p className="fiche-prix">
              dès {formaterFcfa(fcfa)} FCFA <small>environ {enEuros(fcfa)} €</small>
            </p>
            <p className="chapeau">{service.phrase}</p>
            <p className="fiche-label">Inclus</p>
            <ul className="puces">
              {service.inclus.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <ul className="liste-coches">
              {service.livrables.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <p className="fiche-delai">
              <strong>Délai :</strong> {service.delai} · <strong>Pour qui :</strong> {service.pourQui}
            </p>
            <div className="boutons">
              <button type="button" className={`bouton ${dansDevis ? "bouton-contour" : "bouton-plein"}`} onClick={() => panier.basculer(service.cle)} aria-pressed={dansDevis}>
                {dansDevis ? "✓ Dans ton devis (retirer)" : "Ajouter au devis"}
              </button>
              {dansDevis && (
                <button type="button" className="bouton bouton-sombre" onClick={panier.ouvrir}>
                  Voir mon devis ({panier.cles.length})
                </button>
              )}
            </div>
            <Link className="lien-fleche" href={`/services/${service.cle}`}>
              Voir la fiche complète →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
