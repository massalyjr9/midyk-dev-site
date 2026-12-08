"use client";

// Hero de l'accueil : gros titre qui monte ligne par ligne, téléphone 3D avec le showreel.
// Le téléphone fait un tour complet pendant qu'on quitte le hero.

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { VueTelephoneHero, useActif3D } from "@/composants/3d/Contexte3D";
import { animationsReduites, connexionLente, quandLibre } from "@/lib/capacites";

export default function HeroImmersif() {
  const actif3D = useActif3D();
  const zone = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const tour = useRef(0);
  const [videoPrete, setVideoPrete] = useState<HTMLVideoElement | null>(null);

  // Le showreel se charge après le texte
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

  // Avancement du défilement dans le hero (0 en haut, 1 quand il a quitté l'écran)
  useEffect(() => {
    const calculer = () => {
      const el = zone.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      tour.current = Math.min(Math.max(-r.top / r.height, 0), 1);
    };
    calculer();
    window.addEventListener("scroll", calculer, { passive: true });
    return () => window.removeEventListener("scroll", calculer);
  }, []);

  // Entrée du titre et des boutons
  useEffect(() => {
    if (animationsReduites()) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.15 })
        .from(".im-ligne > span", { yPercent: 110, rotate: 4, duration: 1.3, stagger: 0.1, ease: "expo.out" })
        .from(".im-hero-bas > *, .im-hero .surtitre", { y: 30, opacity: 0, duration: 1, stagger: 0.07, ease: "expo.out" }, 0.3)
        .from(".im-hero-telephone", { x: 160, opacity: 0, duration: 1.6, ease: "expo.out" }, 0);
      gsap.to(".im-hero-texte", {
        yPercent: -20,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: zone.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, zone);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={zone} className="im-hero" aria-labelledby="titre-accueil">
      <div className="im-hero-telephone">
        <span className="telephone-css repli-3d">
          <video ref={video} poster="/videos/showreel.jpg" muted loop playsInline preload="none" crossOrigin="anonymous" aria-label="Showreel des pubs animées Midyk Dev" width={540} height={960} />
        </span>
        {actif3D && <VueTelephoneHero video={videoPrete} tour={tour} className="vue-3d" />}
      </div>

      <div className="conteneur im-hero-texte">
        <span className="surtitre">Tu as un produit ?</span>
        <h1 id="titre-accueil">
          <span className="im-ligne">
            <span>Je le fais</span>
          </span>
          <span className="im-ligne">
            <span className="accent">vendre</span>
          </span>
          <span className="im-ligne">
            <span>en ligne.</span>
          </span>
        </h1>
        <div className="im-hero-bas">
          <p>Publicités animées, sites, boutiques, applications : une expérience digitale qui arrête le scroll et qui vend.</p>
          <a href="#contact" className="bouton bouton-plein" data-aimant>
            Demander un devis →
          </a>
          <a href="#services" className="bouton im-bouton-verre" data-aimant>
            Mes services
          </a>
        </div>
      </div>
    </section>
  );
}
