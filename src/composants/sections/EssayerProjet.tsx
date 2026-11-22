"use client";

// Réalisations présentées comme une cabine d'essayage : les projets sont alignés,
// celui qu'on touche passe au premier plan et le panneau détaille ce qu'il contient.

import { useState } from "react";
import Link from "next/link";
import VideoAuto from "@/composants/ui/VideoAuto";
import { realisations } from "@/donnees/realisations";
import { trouverService } from "@/donnees/services";

export default function EssayerProjet() {
  const [choisi, setChoisi] = useState(0);
  const r = realisations[choisi];

  return (
    <section className="section" id="realisations" aria-labelledby="titre-realisations">
      <div className="conteneur">
        <span className="surtitre" data-revele>
          Réalisations
        </span>
        <h2 id="titre-realisations" data-revele>
          Des projets concrets pour des clients satisfaits.
        </h2>
        <p className="chapeau" data-revele>
          Touche un projet pour voir ce qu&apos;il contient.
        </p>

        <div className="essayage">
          <div className="essayage-rangee" role="tablist" aria-label="Projets">
            {realisations.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={i === choisi}
                aria-controls="panneau-projet"
                className="essayage-projet"
                data-choisi={i === choisi ? "oui" : "non"}
                onClick={() => setChoisi(i)}
              >
                <span className="cadre-video">
                  <VideoAuto src={p.video} poster={p.poster} titre={`Vidéo ${p.nom}`} />
                </span>
                <span className="essayage-nom">{p.nom}</span>
              </button>
            ))}
          </div>

          <aside className="essayage-panneau" id="panneau-projet" role="tabpanel" aria-live="polite">
            <p className="fiche-label">Dans ce projet</p>
            <h3>{r.nom}</h3>
            <p className="essayage-type">
              {r.type} · {r.lieu}
            </p>
            <ul className="essayage-liste">
              {r.points.map((point, i) => (
                <li key={point}>
                  <span className="essayage-numero">0{i + 1}</span>
                  {point}
                </li>
              ))}
            </ul>
            <p className="resultat">{r.resultat}</p>
            <p className="essayage-services">
              {r.services.map((cle) => (
                <Link key={cle} href={`/services/${cle}`} className="puce-lien">
                  {trouverService(cle)!.titreCourt}
                </Link>
              ))}
            </p>
            <Link className="bouton bouton-sombre" href={`/realisations/${r.slug}`}>
              Voir le projet
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
