import type { Metadata } from "next";
import Link from "next/link";
import VideoAuto from "@/composants/ui/VideoAuto";
import { realisations } from "@/donnees/realisations";

export const metadata: Metadata = {
  title: "Réalisations",
  description: "Pubs animées, boutiques et sites sur mesure réalisés par Midyk Dev : Let's Go Drive, MIDYK Wellness, SenLudo.",
  alternates: { canonical: "/realisations" },
};

export default function PageRealisations() {
  return (
    <>
      <section className="page-tete conteneur">
        <p className="fil">
          <Link href="/">Accueil</Link> / Réalisations
        </p>
        <span className="surtitre">Réalisations</span>
        <h1>Des projets qui tournent déjà.</h1>
        <p className="chapeau">Chaque projet est présenté par ce qu&apos;il change pour le client.</p>
      </section>
      <section className="section conteneur" style={{ paddingTop: 0 }}>
        <div className="liste-realisations">
          {realisations.map((r) => (
            <Link key={r.slug} href={`/realisations/${r.slug}`} className="carte carte-realisation">
              <div className="cadre-video">
                <VideoAuto src={r.video} poster={r.poster} titre={`Vidéo ${r.nom}`} />
              </div>
              <div>
                <span className="surtitre">
                  {r.type} · {r.lieu}
                </span>
                <h2>{r.nom}</h2>
                <p className="resultat">{r.resultat}</p>
                <p style={{ marginTop: 16 }}>
                  <span className="lien-fleche">Voir le projet →</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
