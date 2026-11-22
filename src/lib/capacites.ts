// Ce que l'appareil du visiteur peut afficher sans ralentir.

type NavigatorConnexion = Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };

export function animationsReduites(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Connexion lente ou mode économie de données activé. */
export function connexionLente(): boolean {
  const connexion = (navigator as NavigatorConnexion).connection;
  if (connexion?.saveData) return true;
  return !!connexion?.effectiveType && /(^|-)2g$/.test(connexion.effectiveType);
}

export function ecranTactile(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

/** La 3D ne se charge que si l'appareil et la connexion le permettent. */
export function peutAfficher3D(): boolean {
  if (animationsReduites() || connexionLente()) return false;
  try {
    const essai = document.createElement("canvas");
    return !!(essai.getContext("webgl2") || essai.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Lance une tâche quand la page a fini de charger et que le navigateur est libre. */
export function quandLibre(tache: () => void): () => void {
  let annule = false;
  const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
  const lancer = () => {
    if (annule) return;
    if (w.requestIdleCallback) w.requestIdleCallback(() => !annule && tache(), { timeout: 1500 });
    else window.setTimeout(() => !annule && tache(), 200);
  };
  if (document.readyState === "complete") lancer();
  else window.addEventListener("load", lancer, { once: true });
  return () => {
    annule = true;
    window.removeEventListener("load", lancer);
  };
}
