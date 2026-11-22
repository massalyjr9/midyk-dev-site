import type { Metadata } from "next";
import { contact } from "@/donnees/config";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment Midyk Dev utilise les données envoyées par le formulaire de devis.",
  alternates: { canonical: "/confidentialite" },
};

export default function Confidentialite() {
  return (
    <section className="page-tete conteneur texte-legal" style={{ maxWidth: 800 }}>
      <h1>Politique de confidentialité</h1>

      <h2>Données collectées</h2>
      <p>
        Quand tu remplis le formulaire de devis, tu envoies : ton nom, ton activité, ton contact (WhatsApp ou e-mail), le
        service voulu, ton budget indicatif et ton message.
      </p>

      <h2>À quoi elles servent</h2>
      <p>Uniquement à répondre à ta demande et à préparer ton devis. Elles ne sont ni vendues ni partagées.</p>

      <h2>Où elles vont</h2>
      <p>
        Le formulaire envoie un e-mail à Midyk Dev via Gmail (Google). Rien n&apos;est enregistré dans une base de données du
        site. Le site est hébergé par Vercel.
      </p>

      <h2>Combien de temps</h2>
      <p>Les échanges sont conservés 3 ans au plus après le dernier contact, puis supprimés.</p>

      <h2>Cookies et mesure d&apos;audience</h2>
      <p>Le site ne dépose aucun cookie publicitaire ni de mesure d&apos;audience. Aucun bandeau n&apos;est donc nécessaire.</p>

      <h2>Tes droits</h2>
      <p>
        Tu peux demander à consulter, corriger ou supprimer tes données à tout moment en écrivant à {contact.email}. Tu peux
        aussi saisir la CNIL (cnil.fr).
      </p>
    </section>
  );
}
