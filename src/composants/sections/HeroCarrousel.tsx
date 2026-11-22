"use client";

// Hero : les cinq services flottent en carrousel. Le défilement fait tourner le carrousel,
// le service du centre s'anime, la pastille « Découvrir » ouvre sa fiche produit.

import { useEffect, useRef, useState } from "react";
import { VueCarrousel, useActif3D } from "@/composants/3d/Contexte3D";
import IconeService from "@/composants/ui/IconeService";
import { services } from "@/donnees/services";
import { enEuros, formaterFcfa, tarifsFcfa } from "@/donnees/tarifs";
import { allerA, defilerVers } from "@/lib/defilement";
import { animationsReduites, connexionLente, quandLibre } from "@/lib/capacites";

const N = services.length;
export const EVENEMENT_SERVICE = "midyk:service";

/** Ouvre la fiche produit d'un service dans la section Services. */
export function choisirService(cle: string) {
  window.dispatchEvent(new CustomEvent(EVENEMENT_SERVICE, { detail: cle }));
  allerA("services");
}

/** Le carrousel marque une pause sur chaque service pendant le défilement. */
function avecPauses(brut: number) {
  const i = Math.floor(brut);
  const f = brut - i;
  const k = Math.min(Math.max((f - 0.3) / 0.4, 0), 1);
  return i + k * k * (3 - 2 * k);
}

export default function HeroCarrousel() {
  const actif3D = useActif3D();
  const zone = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const etat = useRef({ position: 0 });
  const [centre, setCentre] = useState(0);
  const [videoPrete, setVideoPrete] = useState<HTMLVideoElement | null>(null);
  const [son, setSon] = useState(false);

  // Position du carrousel selon le défilement de la section
  useEffect(() => {
    let attente = 0;
    const calculer = () => {
      const el = zone.current;
      if (!el) return;
      const course = el.offsetHeight - window.innerHeight;
      const p = course > 0 ? Math.min(Math.max(-el.getBoundingClientRect().top / course, 0), 1) : 0;
      const brut = p * (N - 1);
      etat.current.position = avecPauses(brut);
      setCentre(Math.round(brut));
    };
    const surDefilement = () => {
      cancelAnimationFrame(attente);
      attente = requestAnimationFrame(calculer);
    };
    calculer();
    window.addEventListener("scroll", surDefilement, { passive: true });
    window.addEventListener("resize", surDefilement);
    return () => {
      cancelAnimationFrame(attente);
      window.removeEventListener("scroll", surDefilement);
      window.removeEventListener("resize", surDefilement);
    };
  }, []);

  // Le showreel (sur l'écran du téléphone) se charge après le texte
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    setVideoPrete(v);
    if (connexionLente() || animationsReduites()) return;
    return quandLibre(() => {
      if (!v.src) v.src = "/videos/showreel.mp4";
      v.play().catch(() => {});
    });
  }, []);

  function aller(i: number) {
    const el = zone.current;
    if (!el) return;
    const index = Math.min(Math.max(i, 0), N - 1);
    const course = el.offsetHeight - window.innerHeight;
    const haut = el.getBoundingClientRect().top + window.scrollY;
    defilerVers(haut + (index / (N - 1)) * course + 2);
  }

  function basculerSon() {
    const v = video.current;
    if (!v) return;
    if (!v.src) v.src = "/videos/showreel.mp4";
    v.muted = !v.muted;
    setSon(!v.muted);
    v.play().catch(() => {});
  }

  const service = services[centre];
  const fcfa = tarifsFcfa[service.cle];

  return (
    <section ref={zone} className="hero-carrousel" aria-labelledby="titre-hero">
      <div className="hero-collant">
        <div className="disque" aria-hidden="true">
          <svg viewBox="0 0 400 400">
            <defs>
              <path id="cercle-texte" d="M200,200 m-160,0 a160,160 0 1,1 320,0 a160,160 0 1,1 -320,0" />
            </defs>
            <polygon className="disque-forme" points="200,8 336,64 392,200 336,336 200,392 64,336 8,200 64,64" />
            <text className="disque-texte">
              <textPath href="#cercle-texte" startOffset="0">
                JE FAIS VENDRE TES PRODUITS EN LIGNE · PUBS · SITES · BOUTIQUES · APPLIS ·
              </textPath>
            </text>
          </svg>
        </div>

        <div className="conteneur hero-titre">
          <p className="surtitre">Tu as un produit&nbsp;?</p>
          <h1 id="titre-hero">
            Je le fais <span className="accent">vendre</span> en ligne.
          </h1>
          <p className="chapeau hero-chapeau">Publicités, sites, boutiques, applications... avec une expérience digitale qui fait la différence.</p>
          <div className="boutons">
            <a href="#contact" className="bouton bouton-plein" onClick={(e) => (e.preventDefault(), allerA("contact"))}>
              Demander un devis
            </a>
            <a href="#services" className="bouton bouton-contour" onClick={(e) => (e.preventDefault(), allerA("services"))}>
              Découvrir mes services
            </a>
          </div>
        </div>

        <div className="carrousel-scene">
          {/* Version simple, sans 3D : cartes posées en arc */}
          <div className="carrousel-repli repli-3d">
            {services.map((s, i) => {
              const d = i - centre;
              return (
                <button
                  key={s.cle}
                  type="button"
                  className="carte-carrousel"
                  style={{ ["--d" as string]: d, ["--ad" as string]: Math.abs(d) }}
                  data-centre={d === 0 ? "oui" : "non"}
                  onClick={() => (d === 0 ? choisirService(s.cle) : aller(i))}
                  aria-label={d === 0 ? `Découvrir : ${s.titre}` : `Afficher : ${s.titre}`}
                  tabIndex={Math.abs(d) > 1 ? -1 : 0}
                >
                  {s.cle === "pubs-animees" ? (
                    <span className="telephone-css telephone-mini">
                      <video ref={video} poster="/videos/showreel.jpg" muted loop playsInline preload="none" crossOrigin="anonymous" aria-label="Showreel des réalisations Midyk Dev" width={540} height={960} />
                    </span>
                  ) : (
                    <span className="carte-carrousel-icone">
                      <IconeService cle={s.cle} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {actif3D && <VueCarrousel video={videoPrete} etat={etat} centre={centre} surClic={(i) => (i === centre ? choisirService(services[i].cle) : aller(i))} className="vue-3d" />}
        </div>

        <div className="carrousel-bas">
          <button type="button" className="fleche" onClick={() => aller(centre - 1)} disabled={centre === 0} aria-label="Service précédent">
            ‹
          </button>
          <div className="carrousel-info" aria-live="polite">
            <button type="button" className="pastille-decouvrir" onClick={() => choisirService(service.cle)}>
              <span className="point" aria-hidden="true" />
              Découvrir : {service.titreCourt}
            </button>
            <p>
              <strong>dès {formaterFcfa(fcfa)} FCFA</strong> · environ {enEuros(fcfa)} €
            </p>
          </div>
          <button type="button" className="fleche" onClick={() => aller(centre + 1)} disabled={centre === N - 1} aria-label="Service suivant">
            ›
          </button>
        </div>

        <div className="carrousel-coin">
          <span className="compteur">
            0{centre + 1} <small>/ 0{N}</small>
          </span>
          {service.cle === "pubs-animees" && (
            <button type="button" className="bouton-rond" onClick={basculerSon} aria-pressed={son}>
              {son ? "Son activé" : "Activer le son"}
            </button>
          )}
        </div>
        <p className="defiler-indice" aria-hidden="true">
          Défile pour découvrir
        </p>
      </div>
    </section>
  );
}
