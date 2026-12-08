"use client";

// Curseur rond qui grossit sur les projets, et boutons [data-aimant] attirés par le pointeur.
// Rien sur écran tactile ni avec « réduire les animations ».

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { animationsReduites, ecranTactile } from "@/lib/capacites";

export default function Curseur() {
  const rond = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rond.current;
    if (!el || ecranTactile() || animationsReduites()) return;
    el.dataset.actif = "oui";
    const x = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3" });
    const bouger = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      el.dataset.gros = (e.target as Element).closest?.(".im-projets li") ? "oui" : "non";
    };
    window.addEventListener("pointermove", bouger);

    const nettoyages = Array.from(document.querySelectorAll<HTMLElement>("[data-aimant]")).map((b) => {
      const bx = gsap.quickTo(b, "x", { duration: 0.6, ease: "elastic.out(1,.4)" });
      const by = gsap.quickTo(b, "y", { duration: 0.6, ease: "elastic.out(1,.4)" });
      const attirer = (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        bx((e.clientX - r.left - r.width / 2) * 0.3);
        by((e.clientY - r.top - r.height / 2) * 0.3);
      };
      const lacher = () => (bx(0), by(0));
      b.addEventListener("pointermove", attirer);
      b.addEventListener("pointerleave", lacher);
      return () => (b.removeEventListener("pointermove", attirer), b.removeEventListener("pointerleave", lacher));
    });

    return () => {
      window.removeEventListener("pointermove", bouger);
      nettoyages.forEach((n) => n());
    };
  }, []);

  return (
    <div ref={rond} className="im-curseur" aria-hidden="true">
      <span>Voir</span>
    </div>
  );
}
