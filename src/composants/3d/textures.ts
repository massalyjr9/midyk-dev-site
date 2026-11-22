// Écrans dessinés en 2D (canvas) puis posés sur les objets 3D.
// Les mêmes dessins servent aussi de version simple quand la 3D n'est pas disponible.

export const COULEURS = {
  fond: "#0B0B0E",
  surface: "#17171D",
  jaune: "#FFB703",
  bordeaux: "#800020",
  bordeauxSombre: "#4A0013",
  blanc: "#FFFFFF",
  gris: "#9A9AA5",
  clair: "#F4F2EE",
};

const POLICE = '"Plus Jakarta Sans", system-ui, sans-serif';

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, l: number, h: number, r: number, couleur: string | CanvasGradient) {
  ctx.fillStyle = couleur;
  ctx.beginPath();
  ctx.roundRect(x, y, l, h, r);
  ctx.fill();
}

function texte(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, taille: number, couleur: string, poids = 700, align: CanvasTextAlign = "left") {
  ctx.fillStyle = couleur;
  ctx.font = `${poids} ${taille}px ${POLICE}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(t, x, y);
}

export function creerCanvas(l: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = l;
  c.height = h;
  return c;
}

/** Maquette d'un site vitrine, pour l'écran de l'ordinateur portable. */
export function dessinerMaquetteSite(c = creerCanvas(1024, 640)): HTMLCanvasElement {
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = COULEURS.fond;
  ctx.fillRect(0, 0, 1024, 640);
  // Barre de navigation
  rect(ctx, 40, 32, 36, 36, 18, COULEURS.jaune);
  texte(ctx, "Ta Marque", 92, 50, 26, COULEURS.blanc, 800);
  ["Accueil", "Produits", "Avis", "Contact"].forEach((m, i) => texte(ctx, m, 560 + i * 110, 50, 20, COULEURS.gris, 600));
  // Bloc principal
  texte(ctx, "Ton produit,", 40, 170, 54, COULEURS.blanc, 800);
  texte(ctx, "livré chez toi.", 40, 232, 54, COULEURS.jaune, 800);
  rect(ctx, 40, 270, 400, 14, 7, "#2A2A33");
  rect(ctx, 40, 296, 320, 14, 7, "#2A2A33");
  rect(ctx, 40, 340, 220, 58, 29, COULEURS.jaune);
  texte(ctx, "Commander", 150, 369, 22, "#000", 800, "center");
  const g = ctx.createLinearGradient(560, 110, 980, 420);
  g.addColorStop(0, COULEURS.bordeaux);
  g.addColorStop(1, COULEURS.bordeauxSombre);
  rect(ctx, 560, 110, 420, 300, 24, g);
  // Produit stylisé
  rect(ctx, 735, 170, 70, 30, 8, COULEURS.clair);
  rect(ctx, 715, 196, 110, 180, 30, COULEURS.clair);
  rect(ctx, 735, 250, 70, 50, 10, COULEURS.jaune);
  // Cartes
  [0, 1, 2].forEach((i) => {
    rect(ctx, 40 + i * 320, 450, 296, 150, 20, COULEURS.surface);
    rect(ctx, 64 + i * 320, 476, 48, 48, 14, i === 1 ? COULEURS.bordeaux : COULEURS.jaune);
    rect(ctx, 64 + i * 320, 546, 200, 14, 7, "#33333D");
    rect(ctx, 64 + i * 320, 572, 140, 12, 6, "#2A2A33");
  });
  return c;
}

/** Tableau de bord d'un site sur mesure : calendrier, dates bloquées, acompte reçu. */
export function dessinerTableauBord(c = creerCanvas(720, 480)): HTMLCanvasElement {
  const ctx = c.getContext("2d")!;
  rect(ctx, 0, 0, 720, 480, 28, COULEURS.surface);
  texte(ctx, "Réservations", 36, 46, 30, COULEURS.blanc, 800);
  rect(ctx, 520, 24, 168, 44, 22, COULEURS.jaune);
  texte(ctx, "+ 3 cette semaine", 604, 46, 17, "#000", 800, "center");
  const jours = ["L", "M", "M", "J", "V", "S", "D"];
  jours.forEach((j, i) => texte(ctx, j, 60 + i * 56, 104, 18, COULEURS.gris, 700, "center"));
  const bloques = new Set([3, 4, 5, 11, 12, 18, 19, 20, 21]);
  for (let n = 0; n < 28; n++) {
    const x = 36 + (n % 7) * 56;
    const y = 124 + Math.floor(n / 7) * 56;
    const couleur = n === 15 ? COULEURS.jaune : bloques.has(n) ? COULEURS.bordeaux : "#24242C";
    rect(ctx, x, y, 48, 48, 12, couleur);
    texte(ctx, String(n + 1), x + 24, y + 25, 18, n === 15 ? "#000" : COULEURS.blanc, 700, "center");
  }
  rect(ctx, 450, 124, 236, 120, 20, "#1F1F27");
  texte(ctx, "Acompte reçu", 470, 158, 20, COULEURS.gris, 600);
  texte(ctx, "+ 15 000 F", 470, 204, 36, COULEURS.jaune, 800);
  rect(ctx, 450, 260, 236, 172, 20, "#1F1F27");
  [60, 95, 70, 120, 100].forEach((h, i) => rect(ctx, 476 + i * 42, 412 - h, 26, h, 8, i === 3 ? COULEURS.jaune : COULEURS.bordeaux));
  return c;
}

/** Écran de pub produit : le produit au centre, l'appel à commander. */
export function dessinerEcranProduit(c = creerCanvas(540, 1080)): HTMLCanvasElement {
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 1080);
  g.addColorStop(0, COULEURS.bordeaux);
  g.addColorStop(1, COULEURS.fond);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 540, 1080);
  rect(ctx, 40, 70, 150, 44, 22, COULEURS.jaune);
  texte(ctx, "NOUVEAU", 115, 92, 20, "#000", 800, "center");
  texte(ctx, "Le produit", 40, 210, 58, COULEURS.blanc, 800);
  texte(ctx, "qui change tout.", 40, 276, 46, COULEURS.jaune, 800);
  ctx.fillStyle = "rgba(255,183,3,0.25)";
  ctx.beginPath();
  ctx.arc(270, 600, 190, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, 230, 410, 80, 40, 10, COULEURS.clair);
  rect(ctx, 195, 445, 150, 300, 50, COULEURS.clair);
  rect(ctx, 220, 540, 100, 90, 14, COULEURS.jaune);
  rect(ctx, 40, 880, 460, 96, 48, COULEURS.jaune);
  texte(ctx, "Commander", 270, 928, 34, "#000", 800, "center");
  ["TikTok", "Reels", "Shorts"].forEach((f, i) => {
    rect(ctx, 40 + i * 156, 800, 140, 46, 23, "rgba(255,255,255,0.12)");
    texte(ctx, f, 110 + i * 156, 823, 20, COULEURS.blanc, 700, "center");
  });
  return c;
}

export const ETAPES_RESERVATION = [
  { titre: "Le catalogue de véhicules", texte: "Le client filtre par prix et par modèle, et voit les voitures disponibles." },
  { titre: "La réservation", texte: "Il choisit ses dates sur le calendrier. Les dates déjà prises sont grisées." },
  { titre: "Le paiement de l'acompte", texte: "Il paie 20 % par Wave ou Orange Money, directement sur le site." },
  { titre: "Le blocage automatique des dates", texte: "La réservation est confirmée et les dates se bloquent toutes seules. Plus de double réservation." },
];

function voiture(ctx: CanvasRenderingContext2D, x: number, y: number, couleur: string) {
  rect(ctx, x, y + 26, 150, 44, 16, couleur);
  rect(ctx, x + 30, y, 86, 40, 16, couleur);
  rect(ctx, x + 42, y + 8, 28, 22, 6, "#CFE6F5");
  rect(ctx, x + 76, y + 8, 28, 22, 6, "#CFE6F5");
  ctx.fillStyle = "#111";
  [x + 32, x + 118].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, y + 72, 17, 0, Math.PI * 2);
    ctx.fill();
  });
}

function calendrier(ctx: CanvasRenderingContext2D, y: number, choix: number[], pris: number[], verrou: boolean) {
  ["L", "M", "M", "J", "V", "S", "D"].forEach((j, i) => texte(ctx, j, 72 + i * 66, y, 20, "#777", 700, "center"));
  for (let n = 0; n < 30; n++) {
    const x = 42 + (n % 7) * 66;
    const yy = y + 24 + Math.floor(n / 7) * 66;
    let fond = "#F1F1F4";
    let encre = "#222";
    if (pris.includes(n)) {
      fond = "#D9D9DE";
      encre = "#999";
    }
    if (choix.includes(n)) {
      fond = verrou ? COULEURS.bordeaux : COULEURS.jaune;
      encre = verrou ? "#fff" : "#000";
    }
    rect(ctx, x, yy, 58, 58, 14, fond);
    texte(ctx, String(n + 1), x + 29, yy + 30, 20, encre, 700, "center");
  }
}

/** Les quatre écrans du parcours de réservation Let's Go Drive (données fictives). */
export function dessinerReservation(c: HTMLCanvasElement, etape: number) {
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 540, 1080);
  rect(ctx, 0, 0, 540, 150, 0, "#111116");
  texte(ctx, "Let's Go Drive", 40, 92, 34, "#fff", 800);
  texte(ctx, "Dakar", 500, 92, 22, COULEURS.jaune, 700, "right");
  // Progression
  [0, 1, 2, 3].forEach((i) => rect(ctx, 40 + i * 118, 176, 106, 8, 4, i <= etape ? COULEURS.jaune : "#E3E3E8"));

  if (etape === 0) {
    texte(ctx, "Nos voitures", 40, 236, 36, "#111", 800);
    ["Toutes", "SUV", "Citadine"].forEach((f, i) => {
      rect(ctx, 40 + i * 140, 270, 126, 48, 24, i === 1 ? "#111" : "#F1F1F4");
      texte(ctx, f, 103 + i * 140, 295, 19, i === 1 ? "#fff" : "#333", 700, "center");
    });
    const voitures: [string, string, string][] = [
      ["SUV compact", "45 000 F / jour", "#2F2F38"],
      ["Berline", "35 000 F / jour", "#8A8A95"],
      ["Citadine", "25 000 F / jour", COULEURS.bordeaux],
    ];
    voitures.forEach(([nom, prix, couleur], i) => {
      const y = 350 + i * 230;
      rect(ctx, 40, y, 460, 206, 24, "#F6F6F8");
      voiture(ctx, 70, y + 60, couleur);
      texte(ctx, nom, 260, y + 70, 26, "#111", 800);
      texte(ctx, prix, 260, y + 112, 22, "#444", 600);
      rect(ctx, 260, y + 140, 200, 44, 22, i === 0 ? COULEURS.jaune : "#111");
      texte(ctx, "Réserver", 360, y + 162, 19, i === 0 ? "#000" : "#fff", 800, "center");
    });
  } else if (etape === 1) {
    texte(ctx, "Tes dates", 40, 236, 36, "#111", 800);
    texte(ctx, "SUV compact", 40, 282, 22, "#666", 600);
    calendrier(ctx, 340, [13, 14, 15], [4, 5, 6, 20, 21], false);
    rect(ctx, 40, 860, 460, 110, 24, "#F6F6F8");
    texte(ctx, "14 au 16, 3 jours", 64, 896, 24, "#111", 800);
    texte(ctx, "135 000 F", 64, 936, 22, "#666", 600);
    rect(ctx, 310, 884, 168, 64, 32, COULEURS.jaune);
    texte(ctx, "Continuer", 394, 916, 20, "#000", 800, "center");
  } else if (etape === 2) {
    texte(ctx, "Acompte 20 %", 40, 236, 36, "#111", 800);
    texte(ctx, "pour bloquer ta voiture", 40, 282, 22, "#666", 600);
    rect(ctx, 40, 330, 460, 180, 28, "#111116");
    texte(ctx, "À payer maintenant", 70, 380, 22, "#aaa", 600);
    texte(ctx, "27 000 F", 70, 446, 60, COULEURS.jaune, 800);
    rect(ctx, 40, 560, 460, 110, 28, "#1DC8FF");
    texte(ctx, "Payer avec Wave", 270, 615, 30, "#fff", 800, "center");
    rect(ctx, 40, 696, 460, 110, 28, "#FF7900");
    texte(ctx, "Payer avec Orange Money", 270, 751, 28, "#fff", 800, "center");
    texte(ctx, "Le reste se paie à la remise des clés.", 270, 870, 20, "#777", 600, "center");
  } else {
    ctx.fillStyle = "#E8F8EE";
    ctx.beginPath();
    ctx.arc(270, 330, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#16A34A";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(222, 332);
    ctx.lineTo(258, 368);
    ctx.lineTo(322, 296);
    ctx.stroke();
    texte(ctx, "Réservation confirmée", 270, 486, 34, "#111", 800, "center");
    texte(ctx, "Acompte reçu par Wave", 270, 530, 22, "#666", 600, "center");
    calendrier(ctx, 600, [13, 14, 15], [4, 5, 6, 20, 21], true);
  }
}
