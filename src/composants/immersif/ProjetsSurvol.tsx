"use client";

// Réalisations : grande liste. Au survol, la vidéo du projet flotte sous le pointeur.
// Sur écran tactile, une miniature s'affiche à côté du nom.

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { realisations } from "@/donnees/realisations";
import { ecranTactile } from "@/lib/capacites";

export default function ProjetsSurvol() {
  const apercu = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const deplacer = useRef<((e: PointerEvent) => void) | null>(null);

  useEffect(() => {
    const el = apercu.current;
    if (!el || ecranTactile()) return;
    const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    const suivre = (e: PointerEvent) => (x(e.clientX), y(e.clientY));
    deplacer.current = suivre;
    window.addEventListener("pointermove", suivre);
    return () => window.removeEventListener("pointermove", suivre);
  }, []);

  function montrer(src: string) {
    const v = video.current;
    if (!v || !deplacer.current) return;
    if (!v.src.endsWith(src)) v.src = src;
    v.play().catch(() => {});
    gsap.to(apercu.current, { scale: 1, rotate: -5, duration: 0.55, ease: "expo.out" });
  }

  function cacher() {
    gsap.to(apercu.current, { scale: 0, rotate: 0, duration: 0.4, ease: "expo.in", onComplete: () => video.current?.pause() });
  }

  return (
    <>
      <ul className="im-projets">
        {realisations.map((r) => (
          <li key={r.slug} onPointerEnter={() => montrer(r.video)} onPointerLeave={cacher}>
            <Link href={`/realisations/${r.slug}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="im-projet-mini" src={r.poster} alt="" loading="lazy" width={540} height={960} />
              <span className="im-projet-nom">{r.nom}</span>
              <span className="im-projet-info">
                {r.type}
                <br />
                {r.lieu}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={apercu} className="im-apercu" aria-hidden="true">
        <video ref={video} muted loop playsInline />
      </div>
    </>
  );
}
