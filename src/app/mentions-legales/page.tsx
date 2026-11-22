import type { Metadata } from "next";
import { contact } from "@/donnees/config";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site Midyk Dev.",
  alternates: { canonical: "/mentions-legales" },
};

// Les champs entre crochets sont à remplir avant la mise en ligne publique,
// puis passer site.mentionsCompletes à true dans src/donnees/config.ts.
const editeur = {
  nom: "[Nom et prénom de l'éditeur]",
  statut: "[Statut : micro-entreprise, EI, SASU...]",
  siret: "[Numéro SIRET]",
  adresse: "[Adresse ou domiciliation]",
};

function Champ({ valeur }: { valeur: string }) {
  return valeur.startsWith("[") ? <span className="a-completer">{valeur}</span> : <>{valeur}</>;
}

export default function MentionsLegales() {
  return (
    <section className="page-tete conteneur texte-legal" style={{ maxWidth: 800 }}>
      <h1>Mentions légales</h1>

      <h2>Éditeur du site</h2>
      <p>
        Midyk Dev
        <br />
        Éditeur : <Champ valeur={editeur.nom} />
        <br />
        Statut : <Champ valeur={editeur.statut} />
        <br />
        SIRET : <Champ valeur={editeur.siret} />
        <br />
        Adresse : <Champ valeur={editeur.adresse} />
        <br />
        E-mail : {contact.email}
        <br />
        Téléphone : {contact.whatsappAffiche}
      </p>
      <p>Directeur de la publication : <Champ valeur={editeur.nom} /></p>

      <h2>Hébergement</h2>
      <p>
        Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.
        <br />
        Site : vercel.com
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, vidéos, animations et le logo Midyk Dev sont protégés. Toute reproduction sans accord écrit est interdite.
        Les marques et visuels des clients présentés dans les réalisations restent la propriété de leurs titulaires et sont
        affichés avec leur accord.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Voir la <a href="/confidentialite">politique de confidentialité</a>.
      </p>
    </section>
  );
}
