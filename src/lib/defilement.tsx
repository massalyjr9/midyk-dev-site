"use client";

// Défilement fluide (Lenis) synchronisé avec les animations GSAP ScrollTrigger.
// Désactivé si le visiteur a choisi « réduire les animations ».

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animationsReduites } from "./capacites";

gsap.registerPlugin(ScrollTrigger);

const HAUT_ENTETE = 72;
let lenis: Lenis | null = null;

/** Fait défiler jusqu'à une section de la page et la fait briller un instant. */
export function allerA(cible: string) {
  const id = cible.replace(/^#/, "");
  const element = document.getElementById(id);
  if (!element) return;
  if (lenis) {
    lenis.scrollTo(element, { offset: -HAUT_ENTETE, duration: 1.4 });
  } else {
    element.scrollIntoView({ behavior: animationsReduites() ? "auto" : "smooth", block: "start" });
  }
  history.replaceState(null, "", `#${id}`);
  element.setAttribute("data-cible", "oui");
  window.setTimeout(() => element.removeAttribute("data-cible"), 1600);
}

/** Fait défiler jusqu'à une position précise de la page (en pixels). */
export function defilerVers(y: number, duree = 1.1) {
  if (lenis) lenis.scrollTo(y, { duration: duree });
  else window.scrollTo({ top: y, behavior: animationsReduites() ? "auto" : "smooth" });
}

export default function DefilementFluide() {
  useEffect(() => {
    if (animationsReduites()) return;
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -HAUT_ENTETE } });
    lenis.on("scroll", ScrollTrigger.update);
    const tic = (temps: number) => lenis?.raf(temps * 1000);
    gsap.ticker.add(tic);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tic);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
