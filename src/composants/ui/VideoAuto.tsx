"use client";

import { useEffect, useRef } from "react";

type Props = {
  src: string;
  poster: string;
  titre: string;
  className?: string;
};

/**
 * Vidéo verticale muette : rien n'est téléchargé avant qu'elle soit près de l'écran,
 * elle joue quand elle est visible et se met en pause sinon.
 * Avec « réduire les animations », seule l'image d'aperçu est affichée.
 */
export default function VideoAuto({ src, poster, titre, className }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          if (!video.src) video.src = src;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.15 },
    );
    observateur.observe(video);
    return () => observateur.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={titre}
      width={540}
      height={960}
    />
  );
}
