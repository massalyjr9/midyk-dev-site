import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const LIMITES = {
  nom: 80,
  activite: 120,
  contactClient: 120,
  service: 400,
  budget: 120,
  message: 2000,
} as const;

type Champ = keyof typeof LIMITES;

// Anti-abus simple : 5 demandes par adresse IP toutes les 10 minutes
const fenetre = 10 * 60 * 1000;
const envoisParIp = new Map<string, number[]>();

function tropDeDemandes(ip: string): boolean {
  const maintenant = Date.now();
  const recents = (envoisParIp.get(ip) || []).filter((t) => maintenant - t < fenetre);
  recents.push(maintenant);
  envoisParIp.set(ip, recents);
  return recents.length > 5;
}

function echapper(texte: string): string {
  return texte.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Retire les retours à la ligne pour les champs utilisés dans les en-têtes de l'e-mail */
function surUneLigne(texte: string): string {
  return texte.replace(/[\r\n]+/g, " ").trim();
}

function erreur(message: string, statut: number) {
  return NextResponse.json({ message }, { status: statut });
}

export async function POST(requete: Request) {
  const ip = requete.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  if (tropDeDemandes(ip)) return erreur("Trop de demandes d'un coup. Réessaie dans quelques minutes.", 429);

  let corps: Record<string, unknown>;
  try {
    corps = await requete.json();
  } catch {
    return erreur("Demande illisible.", 400);
  }

  // Champ piège invisible : rempli seulement par les robots
  if (typeof corps.siteWeb === "string" && corps.siteWeb.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const donnees = {} as Record<Champ, string>;
  for (const champ of Object.keys(LIMITES) as Champ[]) {
    const valeur = typeof corps[champ] === "string" ? (corps[champ] as string).trim() : "";
    if (valeur.length > LIMITES[champ]) return erreur("Un des champs est trop long.", 400);
    donnees[champ] = valeur;
  }
  if (!donnees.nom || !donnees.activite || !donnees.contactClient || !donnees.service || !donnees.message) {
    return erreur("Merci de remplir tous les champs obligatoires.", 400);
  }

  const utilisateur = process.env.GMAIL_UTILISATEUR;
  const motDePasse = process.env.GMAIL_MOT_DE_PASSE_APPLICATION;
  if (!utilisateur || !motDePasse) {
    console.error("Envoi du devis impossible : identifiants Gmail absents.");
    return erreur("L'envoi est momentanément indisponible.", 503);
  }

  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user: utilisateur, pass: motDePasse },
  });

  const lignes: [string, string][] = [
    ["Nom", donnees.nom],
    ["Activité", donnees.activite],
    ["Contact", donnees.contactClient],
    ["Service", donnees.service],
    ["Budget", donnees.budget || "Non précisé"],
  ];
  const texte = `${lignes.map(([k, v]) => `${k} : ${v}`).join("\n")}\n\nMessage :\n${donnees.message}`;
  const html = `
    <h2 style="font-family:sans-serif">Nouvelle demande de devis</h2>
    <table style="font-family:sans-serif;border-collapse:collapse">
      ${lignes.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td style="padding:4px 0"><strong>${echapper(v)}</strong></td></tr>`).join("")}
    </table>
    <p style="font-family:sans-serif;white-space:pre-wrap;margin-top:16px">${echapper(donnees.message)}</p>`;

  const contactEstEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donnees.contactClient);

  try {
    await transport.sendMail({
      from: { name: "Site Midyk Dev", address: utilisateur },
      to: process.env.DEVIS_DESTINATAIRE || utilisateur,
      replyTo: contactEstEmail ? surUneLigne(donnees.contactClient) : undefined,
      subject: surUneLigne(`Devis : ${donnees.service}, ${donnees.nom}`).slice(0, 180),
      text: texte,
      html,
    });
  } catch (e) {
    console.error("Échec de l'envoi du devis", e);
    return erreur("L'envoi n'a pas marché.", 502);
  }

  return NextResponse.json({ ok: true });
}
