"use client";

// Les éléments marqués data-revele apparaissent en glissant quand ils arrivent à l'écran.

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animationsReduites } from "@/lib/capacites";

gsap.registerPlugin(ScrollTrigger);

export default function AnimationsScroll() {
  useEffect(() => {
    if (animationsReduites()) return;
    const contexte = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-revele]").forEach((el) => {
        gsap.from(el, {
          y: 48,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      // Les étapes de la méthode s'enchaînent
      gsap.from(".methode li", {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".methode", start: "top 85%", once: true },
      });
    });
    // Les vidéos et images changent la hauteur de la page en se chargeant
    const recalcul = window.setTimeout(() => ScrollTrigger.refresh(), 1200);
    return () => {
      window.clearTimeout(recalcul);
      contexte.revert();
    };
  }, []);
  return null;
}
