"use client";

// Services : la section reste fixe pendant que les cinq cartes glissent à l'horizontale.
// Chaque carte montre une vraie réalisation et s'ajoute au panier devis.
// Avec « réduire les animations », les cartes défilent simplement au doigt.

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import VideoAuto from "@/composants/ui/VideoAuto";
import { services } from "@/donnees/services";
import { enEuros, formaterFcfa, tarifsFcfa, type CleService } from "@/donnees/tarifs";
import { usePanier } from "@/lib/panierDevis";
import { animationsReduites } from "@/lib/capacites";

gsap.registerPlugin(ScrollTrigger);

const MEDIAS: Record<CleService, { video?: string; poster: string }> = {
  "pubs-animees": { video: "/videos/midyk.mp4", poster: "/videos/midyk.jpg" },
  "sites-vitrines": { video: "/videos/letsgodrive.mp4", poster: "/videos/letsgodrive.jpg" },
  "boutiques-e-commerce": { poster: "/videos/midyk-debut.jpg" },
  "sur-mesure": { video: "/videos/letsgodrive-devis.mp4", poster: "/videos/letsgodrive-devis.jpg" },
  animations: { video: "/videos/senludo-vertical.mp4", poster: "/videos/senludo-vertical.jpg" },
};

export default function ServicesDefilants() {
  const panier = usePanier();
  const section = useRef<HTMLElement>(null);
  const piste = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (animationsReduites()) return;
    const ctx = gsap.context(() => {
      const p = piste.current!;
      const course = () => p.scrollWidth - window.innerWidth;
      gsap.to(p, {
        x: () => -course(),
        ease: "none",
        scrollTrigger: { trigger: section.current, pin: true, scrub: 1, end: () => `+=${course()}`, invalidateOnRefresh: true },
      });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} id="services" className="im-services" aria-labelledby="titre-services">
      <div className="im-services-piste" ref={piste}>
        <div className="im-services-intro">
          <span className="surtitre">Services</span>
          <h2 id="titre-services">Des solutions pour booster tes ventes.</h2>
          <p className="chapeau">Choisis ce qu&apos;il te faut, ajoute-le à ton devis, puis envoie une seule demande.</p>
        </div>
        {services.map((s, i) => {
          const media = MEDIAS[s.cle];
          const dedans = panier.contient(s.cle);
          return (
            <article key={s.cle} className="im-carte">
              {media.video ? (
                <VideoAuto src={media.video} poster={media.poster} titre={`Exemple : ${s.titreCourt}`} className="im-carte-media" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={media.poster} alt="" className="im-carte-media" loading="lazy" width={540} height={960} />
              )}
              <span className="im-carte-num">0{i + 1}</span>
              <div className="im-carte-corps">
                <h3>
                  <Link href={`/services/${s.cle}`}>{s.titreCourt}</Link>
                </h3>
                <p>{s.phrase}</p>
                <div className="im-carte-pied">
                  <p className="im-carte-prix">
                    {formaterFcfa(tarifsFcfa[s.cle])} F<small>environ {enEuros(tarifsFcfa[s.cle])} €</small>
                  </p>
                  <button type="button" className="im-ajouter" aria-pressed={dedans} onClick={() => panier.basculer(s.cle)}>
                    {dedans ? "✓ Ajouté" : "+ Ajouter"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
