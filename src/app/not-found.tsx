import Link from "next/link";

export default function PageIntrouvable() {
  return (
    <section className="page-tete conteneur" style={{ minHeight: "60vh" }}>
      <span className="surtitre">Erreur 404</span>
      <h1>Ce ticket n&apos;existe pas.</h1>
      <p className="chapeau">La page que tu cherches a été déchirée, ou n&apos;a jamais été imprimée.</p>
      <Link href="/" className="bouton bouton-plein">
        Retour à l&apos;accueil
      </Link>
    </section>
  );
}
