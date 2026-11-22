"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { lignesTicket } from "@/donnees/ticket";
import { services } from "@/donnees/services";
import { enEuros, formaterFcfa, tarifsFcfa } from "@/donnees/tarifs";
import { allerA } from "@/lib/defilement";
import { peutAfficher3D } from "@/lib/capacites";
import type { Scene } from "@/composants/3d/ticket/sceneTicket";

export default function TicketTarifs() {
  const router = useRouter();
  const conteneur = useRef<HTMLDivElement>(null);
  const infobulle = useRef<HTMLSpanElement>(null);
  const scene = useRef<Scene | null>(null);
  const [etat, setEtat] = useState<"html" | "attente" | "pret">("html");

  function ouvrir(lien: string) {
    if (lien.startsWith("#")) allerA(lien);
    else router.push(lien);
  }

  // Le ticket 3D ne se charge que lorsque la section approche de l'écran
  useEffect(() => {
    const el = conteneur.current;
    if (!el || !peutAfficher3D()) return;
    let annule = false;
    setEtat("attente");
    const obs = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting || scene.current) return;
        obs.disconnect();
        try {
          const { creerScene } = await import("@/composants/3d/ticket/sceneTicket");
          if (annule) return;
          scene.current = await creerScene({
            conteneur: el,
            lignes: lignesTicket,
            logo: "/images/logo-md.png",
            imageTelephone: "/videos/midyk.jpg",
            surClicLigne: (i) => window.setTimeout(() => ouvrir(lignesTicket[i].lien), 450),
            surSurvol: (i, x, y) => {
              const bulle = infobulle.current;
              if (!bulle) return;
              if (i < 0) {
                bulle.dataset.visible = "non";
                return;
              }
              const l = lignesTicket[i];
              bulle.textContent = l.groupe === "total" ? "Demander mon devis" : `Voir : ${l.libelle.toLowerCase()}`;
              bulle.style.left = `${x}px`;
              bulle.style.top = `${y}px`;
              bulle.dataset.visible = "oui";
            },
          });
          if (annule) {
            scene.current.detruire();
            scene.current = null;
            return;
          }
          setEtat("pret");
        } catch {
          if (!annule) setEtat("html");
        }
      },
      { rootMargin: "300px 0px" },
    );
    obs.observe(el);
    return () => {
      annule = true;
      obs.disconnect();
      scene.current?.detruire();
      scene.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lignesServices = lignesTicket.filter((l) => l.groupe === "services");
  const total = lignesTicket.find((l) => l.groupe === "total")!;

  return (
    <section className="section section-bordeaux" id="tarifs" aria-labelledby="titre-tarifs">
      <div className="conteneur tarifs">
        <div className="tarifs-texte">
          <span className="surtitre" data-revele>
            Tarifs
          </span>
          <h2 id="titre-tarifs" data-revele>
            Des prix clairs, <span className="accent">dès le départ.</span>
          </h2>
          <p className="chapeau" data-revele>
            Ce sont les prix de départ. Le devis définitif dépend de ton projet, et il est gratuit.
          </p>
          <ul className="tarifs-liste" data-revele>
            {services.map((s) => (
              <li key={s.cle}>
                <Link href={`/services/${s.cle}`}>
                  <span>{s.titre}</span>
                  <span className="tarifs-prix">
                    {formaterFcfa(tarifsFcfa[s.cle])} FCFA <small>environ {enEuros(tarifsFcfa[s.cle])} €</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="hero-indice">Touche une ligne du ticket pour voir la prestation.</p>
        </div>

        <div className="ticket-scene" ref={conteneur} data-pret={etat === "html" ? "non" : "oui"}>
          <nav className="ticket-html" aria-label="Ticket des tarifs">
            <p className="ticket-html-titre">MIDYK DEV</p>
            <p className="ticket-html-sous">Tarifs, à partir de</p>
            <ul>
              {lignesServices.map((l) => (
                <li key={l.lien}>
                  <Link href={l.lien}>
                    <span>{l.libelle}</span>
                    <span>{l.valeur}</span>
                  </Link>
                </li>
              ))}
              <li>
                <a className="ticket-total" href={total.lien} onClick={(e) => (e.preventDefault(), allerA(total.lien))}>
                  <span>{total.libelle}</span>
                  <span>{total.valeur} &gt;</span>
                </a>
              </li>
            </ul>
          </nav>
          <span className="ticket-infobulle" ref={infobulle} data-visible="non" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
