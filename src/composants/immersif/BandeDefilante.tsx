"use client";

// Bande de texte qui défile seule, accélère et se penche avec la vitesse du défilement.

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { animationsReduites } from "@/lib/capacites";

const MOTS = ["Pubs animées", "Sites", "Boutiques", "Applis"];

export default function BandeDefilante() {
  const piste = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = piste.current;
    if (!el || animationsReduites()) return;
    let x = 0;
    let dernierY = window.scrollY;
    let vitesse = 0;
    const tic = () => {
      const dy = window.scrollY - dernierY;
      dernierY = window.scrollY;
      vitesse += (dy - vitesse) * 0.1;
      x -= 1 + Math.abs(vitesse) * 0.4;
      const moitie = el.scrollWidth / 2;
      if (-x >= moitie) x += moitie;
      el.style.transform = `translateX(${x}px) skewX(${gsap.utils.clamp(-12, 12, -vitesse * 0.4)}deg)`;
    };
    gsap.ticker.add(tic);
    return () => gsap.ticker.remove(tic);
  }, []);

  return (
    <div className="im-bande" aria-hidden="true">
      <div className="im-bande-piste" ref={piste}>
        {[...MOTS, ...MOTS].map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
    </div>
  );
}
