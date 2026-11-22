"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { animationsReduites } from "@/lib/capacites";

type Props = {
  imageAvant: string;
  video: string;
  poster: string;
};

/**
 * Avant / après : la photo à gauche, la pub à droite.
 * Quand le comparateur arrive à l'écran, la barre balaie toute seule une fois.
 * Le bouton lance la pub en entier, avec le son.
 */
export default function Comparateur({ imageAvant, video, poster }: Props) {
  const zone = useRef<HTMLDivElement>(null);
  const lecteur = useRef<HTMLVideoElement>(null);
  const [position, setPosition] = useState(50);
  const [avecSon, setAvecSon] = useState(false);

  useEffect(() => {
    const el = zone.current;
    const v = lecteur.current;
    if (!el || !v) return;
    const reduit = animationsReduites();
    let deja = false;
    const etat = { p: 50 };
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = video;
          if (!reduit) v.play().catch(() => {});
          if (!deja && !reduit) {
            deja = true;
            gsap
              .timeline({ onUpdate: () => setPosition(etat.p) })
              .fromTo(etat, { p: 100 }, { p: 0, duration: 1.6, ease: "power2.inOut", delay: 0.3 })
              .to(etat, { p: 50, duration: 0.9, ease: "power2.out" });
          }
        } else {
          v.pause();
        }
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [video]);

  function lancerAvecSon() {
    const v = lecteur.current;
    if (!v) return;
    if (!v.src) v.src = video;
    const etat = { p: position };
    gsap.to(etat, { p: 0, duration: animationsReduites() ? 0 : 0.6, ease: "power2.out", onUpdate: () => setPosition(etat.p) });
    v.currentTime = 0;
    v.muted = false;
    v.loop = false;
    setAvecSon(true);
    v.play().catch(() => {});
    v.onended = () => {
      v.muted = true;
      v.loop = true;
      setAvecSon(false);
      v.play().catch(() => {});
    };
  }

  return (
    <div className="comparateur-bloc">
      <div ref={zone} className="comparateur" style={{ ["--position" as string]: `${position}%` }}>
        <video ref={lecteur} poster={poster} muted loop playsInline preload="none" aria-label="Après : la pub animée" width={540} height={960} />
        <div className="comparateur-avant">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageAvant} alt="Avant : une image fixe du produit" loading="lazy" width={540} height={960} />
        </div>
        <span className="etiquette etiquette-avant">Avant : la photo</span>
        <span className="etiquette etiquette-apres">Après : la pub</span>
        <div className="comparateur-poignee" aria-hidden="true">
          <span>⇆</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(position)}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Glisser pour comparer la photo et la pub animée"
        />
      </div>
      <button type="button" className="bouton bouton-plein" onClick={lancerAvecSon} disabled={avecSon}>
        {avecSon ? "Lecture avec le son..." : "▶ Lancer la pub avec le son"}
      </button>
    </div>
  );
}
