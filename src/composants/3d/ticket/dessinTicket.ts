// Dessine le ticket de caisse dans un canvas 2D. Le canvas sert ensuite de texture au papier 3D.

import type { LigneTicket } from "@/donnees/ticket";

export const LARGEUR_TEXTURE = 768;
/** Papier vierge en haut du ticket : c'est cette partie qui s'enroule. */
export const AMORCE = 330;

const PAPIER = "#f4f0e6";
const ENCRE = "#151515";
const JAUNE = "#ffb703";
const POLICE = 'ui-monospace, Menlo, Consolas, "Courier New", monospace';

export type ZoneLigne = { index: number; haut: number; bas: number };

export type Disposition = {
  hauteur: number;
  zones: ZoneLigne[];
};

const MARGE = 54;
const HAUT_LIGNE = 76;
const HAUT_TOTAL = 124;

/** Calcule la position verticale de chaque ligne, sans dessiner. */
export function disposer(lignes: LigneTicket[]): Disposition {
  let y = AMORCE + 380; // en-tête
  const zones: ZoneLigne[] = [];
  let groupePrecedent = lignes[0]?.groupe;
  lignes.forEach((ligne, index) => {
    if (ligne.groupe !== groupePrecedent) {
      y += ligne.groupe === "total" ? 56 : 40;
      groupePrecedent = ligne.groupe;
    }
    const h = ligne.groupe === "total" ? HAUT_TOTAL : HAUT_LIGNE;
    zones.push({ index, haut: y, bas: y + h });
    y += h;
  });
  y += 330; // remerciements, code-barres, pseudo
  return { hauteur: Math.ceil(y), zones };
}

function pointilles(ctx: CanvasRenderingContext2D, y: number, double = false) {
  ctx.save();
  ctx.strokeStyle = ENCRE;
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(MARGE, y);
  ctx.lineTo(LARGEUR_TEXTURE - MARGE, y);
  if (double) {
    ctx.moveTo(MARGE, y + 12);
    ctx.lineTo(LARGEUR_TEXTURE - MARGE, y + 12);
  }
  ctx.stroke();
  ctx.restore();
}

function texteCentre(ctx: CanvasRenderingContext2D, texte: string, y: number, taille: number, poids = 700) {
  ctx.font = `${poids} ${taille}px ${POLICE}`;
  ctx.textAlign = "center";
  ctx.fillText(texte, LARGEUR_TEXTURE / 2, y);
}

/** Génère un code-barres toujours identique (pas d'aléatoire, rendu stable). */
function codeBarres(ctx: CanvasRenderingContext2D, y: number, h: number) {
  let x = MARGE + 40;
  let graine = 7;
  const fin = LARGEUR_TEXTURE - MARGE - 40;
  while (x < fin) {
    graine = (graine * 9301 + 49297) % 233280;
    const largeur = 3 + (graine % 4) * 3;
    if (graine % 3 !== 0) ctx.fillRect(x, y, largeur, h);
    x += largeur + 4;
  }
}

export function dessinerTicket(
  ctx: CanvasRenderingContext2D,
  lignes: LigneTicket[],
  disposition: Disposition,
  options: { survol: number; active: number; logo?: HTMLImageElement | null; numero: string; date: string },
) {
  const L = LARGEUR_TEXTURE;
  const H = disposition.hauteur;
  ctx.clearRect(0, 0, L, H);

  // Papier avec bord déchiré en dents de scie en haut et en bas
  ctx.fillStyle = PAPIER;
  ctx.beginPath();
  const dent = 24;
  ctx.moveTo(0, dent);
  for (let x = 0; x <= L; x += dent) ctx.lineTo(x, (x / dent) % 2 === 0 ? dent : 0);
  ctx.lineTo(L, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Léger grain thermique
  const degrade = ctx.createLinearGradient(0, 0, L, 0);
  degrade.addColorStop(0, "rgba(0,0,0,0.05)");
  degrade.addColorStop(0.5, "rgba(0,0,0,0)");
  degrade.addColorStop(1, "rgba(0,0,0,0.05)");
  ctx.fillStyle = degrade;
  ctx.fillRect(0, 0, L, H);

  ctx.fillStyle = ENCRE;
  ctx.textBaseline = "middle";

  // En-tête
  let y = AMORCE;
  if (options.logo) {
    const largeurLogo = 150;
    const hauteurLogo = (options.logo.height / options.logo.width) * largeurLogo;
    // Le logo est blanc et jaune : on le pose sur une pastille noire
    ctx.beginPath();
    ctx.arc(L / 2, y + 66, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(options.logo, L / 2 - largeurLogo / 2, y + 66 - hauteurLogo / 2, largeurLogo, hauteurLogo);
  }
  y += 176;
  texteCentre(ctx, "MIDYK DEV", y, 64, 800);
  y += 52;
  texteCentre(ctx, "PUBS & SITES WEB", y, 30, 700);
  y += 40;
  texteCentre(ctx, "LYON . DAKAR . EN LIGNE", y, 24, 500);
  y += 46;
  ctx.font = `500 24px ${POLICE}`;
  ctx.textAlign = "left";
  ctx.fillText(`TICKET ${options.numero}`, MARGE, y);
  ctx.textAlign = "right";
  ctx.fillText(options.date, L - MARGE, y);
  y += 34;
  pointilles(ctx, y);
  ctx.font = `500 22px ${POLICE}`;
  ctx.textAlign = "left";
  ctx.fillText("ARTICLE", MARGE, disposition.zones[0].haut - 8);
  ctx.textAlign = "right";
  ctx.fillText("À PARTIR DE", L - MARGE, disposition.zones[0].haut - 8);

  // Lignes cliquables
  let groupePrecedent = lignes[0]?.groupe;
  lignes.forEach((ligne, i) => {
    const zone = disposition.zones[i];
    const h = zone.bas - zone.haut;
    const milieu = zone.haut + h / 2;

    if (ligne.groupe !== groupePrecedent) {
      pointilles(ctx, zone.haut - (ligne.groupe === "total" ? 34 : 22), ligne.groupe === "total");
      groupePrecedent = ligne.groupe;
    }

    if (ligne.groupe === "total") {
      ctx.fillStyle = i === options.survol ? JAUNE : ENCRE;
      ctx.fillRect(MARGE - 10, zone.haut + 6, L - 2 * MARGE + 20, h - 12);
      ctx.fillStyle = i === options.survol ? ENCRE : JAUNE;
      ctx.font = `800 40px ${POLICE}`;
      ctx.textAlign = "left";
      ctx.fillText(ligne.libelle, MARGE + 14, milieu);
      ctx.textAlign = "right";
      ctx.fillText(`${ligne.valeur} >`, L - MARGE - 14, milieu);
      ctx.fillStyle = ENCRE;
      return;
    }

    if (i === options.survol || i === options.active) {
      ctx.fillStyle = i === options.survol ? JAUNE : "rgba(255,191,2,0.38)";
      ctx.fillRect(MARGE - 14, zone.haut + 6, L - 2 * MARGE + 28, h - 12);
      ctx.fillStyle = ENCRE;
    }

    ctx.font = `800 31px ${POLICE}`;
    ctx.textAlign = "left";
    const libelle = ligne.libelle;
    ctx.fillText(libelle, MARGE, milieu);
    ctx.textAlign = "right";
    ctx.fillText(ligne.valeur, L - MARGE, milieu);

    // Points de conduite entre le libellé et la valeur
    const debut = MARGE + ctx.measureText(libelle).width + 14;
    ctx.textAlign = "left";
    const largeurValeur = ctx.measureText(ligne.valeur).width;
    const fin = L - MARGE - largeurValeur - 14;
    for (let x = debut; x < fin; x += 16) ctx.fillRect(x, milieu + 6, 4, 4);
  });

  // Pied du ticket
  const dernier = disposition.zones[disposition.zones.length - 1];
  y = dernier.bas + 56;
  texteCentre(ctx, "MERCI ! TOUCHE UNE LIGNE", y, 28, 800);
  y += 38;
  texteCentre(ctx, "DEVIS FINAL SELON TON PROJET", y, 22, 500);
  y += 36;
  codeBarres(ctx, y, 96);
  y += 136;
  texteCentre(ctx, "@midyk.dev", y, 28, 700);
}
