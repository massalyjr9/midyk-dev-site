"use client";

import { useState } from "react";
import { services, trouverService } from "@/donnees/services";
import { formaterFcfa } from "@/donnees/tarifs";
import { usePanier } from "@/lib/panierDevis";
import { lienWhatsapp } from "@/donnees/config";
import { IconeWhatsapp } from "./WhatsappFlottant";

type Etat = { type: "repos" | "envoi" | "ok" | "erreur"; message?: string };

const budgets = [
  "Moins de 50 000 FCFA (76 €)",
  "50 000 à 150 000 FCFA (76 à 229 €)",
  "150 000 à 300 000 FCFA (229 à 457 €)",
  "Plus de 300 000 FCFA (457 €)",
  "Je ne sais pas encore",
];

export default function FormulaireDevis({ serviceParDefaut = "" }: { serviceParDefaut?: string }) {
  const [etat, setEtat] = useState<Etat>({ type: "repos" });
  const panier = usePanier();
  const titresPanier = panier.cles.map((c) => trouverService(c)!.titre).join(", ");

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const donnees = Object.fromEntries(new FormData(formulaire).entries());
    setEtat({ type: "envoi" });
    try {
      const reponse = await fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(donnees),
      });
      const resultat = (await reponse.json().catch(() => ({}))) as { message?: string };
      if (!reponse.ok) throw new Error(resultat.message || "L'envoi n'a pas marché.");
      formulaire.reset();
      panier.vider();
      setEtat({ type: "ok", message: "Merci ! Ta demande est bien partie. Je te réponds sous 24 h." });
    } catch (erreur) {
      setEtat({
        type: "erreur",
        message: `${erreur instanceof Error ? erreur.message : "L'envoi n'a pas marché."} Tu peux aussi m'écrire sur WhatsApp.`,
      });
    }
  }

  return (
    <>
      <form className="formulaire" onSubmit={envoyer} noValidate={false}>
        <div className="champ">
          <label htmlFor="nom">Ton nom</label>
          <input id="nom" name="nom" required maxLength={80} autoComplete="name" />
        </div>
        <div className="champ">
          <label htmlFor="activite">Ton activité</label>
          <input id="activite" name="activite" required maxLength={120} placeholder="Ex : boutique de cosmétiques" />
        </div>
        <div className="champ">
          <label htmlFor="contactClient">Ton WhatsApp ou e-mail</label>
          <input id="contactClient" name="contactClient" required maxLength={120} autoComplete="email" />
        </div>
        {panier.cles.length > 0 ? (
          <div className="champ">
            <span className="champ-titre">Services de ton devis</span>
            <div className="resume-panier">
              <span>{titresPanier}</span>
              <button type="button" className="lien-retirer" onClick={panier.ouvrir}>
                Modifier
              </button>
            </div>
            <input type="hidden" name="service" value={`${titresPanier} (total dès ${formaterFcfa(panier.totalFcfa)} FCFA)`} />
          </div>
        ) : (
          <div className="champ">
            <label htmlFor="service">Service voulu</label>
            <select id="service" name="service" defaultValue={serviceParDefaut} required>
              <option value="" disabled>
                Choisis un service
              </option>
              {services.map((s) => (
                <option key={s.cle} value={s.titre}>
                  {s.titre}
                </option>
              ))}
              <option value="Je ne sais pas encore">Je ne sais pas encore</option>
            </select>
          </div>
        )}
        <div className="champ champ-large">
          <label htmlFor="budget">Budget indicatif</label>
          <select id="budget" name="budget" defaultValue="">
            <option value="">Choisis une fourchette (facultatif)</option>
            {budgets.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div className="champ champ-large">
          <label htmlFor="message">Description du projet</label>
          <textarea id="message" name="message" required maxLength={2000} placeholder="Ton produit, ce que tu veux, ta date idéale..." />
        </div>
        <div className="piege" aria-hidden="true">
          <label htmlFor="siteWeb">Ne pas remplir</label>
          <input id="siteWeb" name="siteWeb" tabIndex={-1} autoComplete="off" />
        </div>
        <button className="bouton bouton-plein" type="submit" disabled={etat.type === "envoi"}>
          {etat.type === "envoi" ? "Envoi en cours..." : "Envoyer ma demande"}
        </button>
        <p className="message-formulaire" data-etat={etat.type} role="status" aria-live="polite" hidden={!etat.message}>
          {etat.message}
        </p>
      </form>
      <p className="ou">ou</p>
      <a className="bouton bouton-contour" style={{ width: "100%" }} href={lienWhatsapp()} target="_blank" rel="noopener noreferrer">
        <IconeWhatsapp />
        Contacter sur WhatsApp
      </a>
    </>
  );
}
