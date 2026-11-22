import type { CleService } from "@/donnees/tarifs";

/** Icônes simples des services (version sans 3D, panier, listes). */
export default function IconeService({ cle }: { cle: CleService }) {
  const commun = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...commun}>
      {cle === "pubs-animees" && (
        <>
          <rect x="14" y="4" width="20" height="40" rx="4" />
          <path d="M21 19l8 5-8 5z" fill="currentColor" />
        </>
      )}
      {cle === "sites-vitrines" && (
        <>
          <rect x="6" y="9" width="36" height="24" rx="3" />
          <path d="M2 38h44M12 16h12M12 22h20" />
        </>
      )}
      {cle === "boutiques-e-commerce" && (
        <>
          <path d="M10 16h28l-2 26H12z" />
          <path d="M18 16v-3a6 6 0 0 1 12 0v3" />
        </>
      )}
      {cle === "sur-mesure" && (
        <>
          <rect x="6" y="8" width="36" height="32" rx="4" />
          <path d="M6 17h36M15 4v8M33 4v8M14 25h5M23 25h5M32 25h5M14 32h5" />
        </>
      )}
      {cle === "animations" && (
        <>
          <path d="M24 4l17 10v20L24 44 7 34V14z" />
          <path d="M24 4v40M7 14l34 20M41 14L7 34" />
        </>
      )}
    </svg>
  );
}
