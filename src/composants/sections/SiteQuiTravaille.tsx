"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VueReservation, useActif3D } from "@/composants/3d/Contexte3D";
import { ETAPES_RESERVATION, dessinerReservation } from "@/composants/3d/textures";
import { trouverRealisation } from "@/donnees/realisations";

export default function SiteQuiTravaille() {
  const actif3D = useActif3D();
  const lgd = trouverRealisation("lets-go-drive")!;
  const ecran = useRef<HTMLCanvasElement>(null);
  const etapes = useRef<(HTMLLIElement | null)[]>([]);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [etape, setEtape] = useState(0);

  // L'écran du téléphone change selon l'étape lue
  useEffect(() => {
    const c = ecran.current;
    if (!c) return;
    dessinerReservation(c, etape);
    setCanvas(c);
  }, [etape]);

  // Les polices peuvent arriver après le premier dessin
  useEffect(() => {
    document.fonts?.ready.then(() => ecran.current && dessinerReservation(ecran.current, 0));
  }, []);

  useEffect(() => {
    const declencheurs = etapes.current.map((el, i) =>
      el
        ? ScrollTrigger.create({
            trigger: el,
            start: "top 62%",
            end: "bottom 62%",
            onToggle: (s) => s.isActive && setEtape(i),
          })
        : null,
    );
    return () => declencheurs.forEach((d) => d?.kill());
  }, []);

  return (
    <section className="section" id="site-qui-vend" aria-labelledby="titre-site">
      <div className="conteneur">
        <span className="surtitre" data-revele>
          Un site qui travaille pour toi
        </span>
        <h2 id="titre-site" data-revele>
          Tes clients réservent et paient. <span className="accent">Même quand tu dors.</span>
        </h2>
        <p className="chapeau" data-revele>
          {lgd.nom}, location de voitures à Dakar. {lgd.avant}
        </p>

        <div className="parcours">
          <div className="parcours-telephone">
            <div className="telephone-css repli-3d">
              <canvas ref={ecran} width={540} height={1080} role="img" aria-label={`Écran du site : ${ETAPES_RESERVATION[etape].titre}`} />
            </div>
            {actif3D && canvas && <VueReservation canvas={canvas} etape={etape} className="vue-3d" />}
          </div>
          <ol className="parcours-etapes">
            {ETAPES_RESERVATION.map((e, i) => (
              <li key={e.titre} ref={(el) => void (etapes.current[i] = el)} data-active={i === etape ? "oui" : "non"}>
                <span className="parcours-numero">0{i + 1}</span>
                <h3>{e.titre}</h3>
                <p>{e.texte}</p>
              </li>
            ))}
            <li className="parcours-fin">
              <p className="resultat">{lgd.resultat}</p>
              <Link className="lien-fleche" href={`/realisations/${lgd.slug}`}>
                Voir le projet en détail →
              </Link>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
