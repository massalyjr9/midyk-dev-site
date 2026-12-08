"use client";

// Un paragraphe qui s'allume mot à mot pendant le défilement.

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animationsReduites } from "@/lib/capacites";

gsap.registerPlugin(ScrollTrigger);

export default function TexteRevele({ texte }: { texte: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (animationsReduites()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".im-mot",
        { opacity: 0.14 },
        { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 80%", end: "bottom 45%", scrub: true } },
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <p ref={ref} className="im-texte-revele">
      {texte.split(" ").map((mot, i) => (
        <span key={i} className="im-mot">
          {mot}{" "}
        </span>
      ))}
    </p>
  );
}
