import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import VideoAuto from "@/composants/ui/VideoAuto";
import { realisations, trouverRealisation } from "@/donnees/realisations";
import { trouverService } from "@/donnees/services";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return realisations.map((r) => ({ slug: r.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = trouverRealisation(slug);
  if (!r) return {};
  return {
    title: `${r.nom}, ${r.type.toLowerCase()}`,
    description: r.metaDescription,
    alternates: { canonical: `/realisations/${r.slug}` },
    openGraph: { title: `${r.nom} | Midyk Dev`, description: r.metaDescription, images: [r.poster] },
  };
}

export default async function PageRealisation({ params }: Props) {
  const { slug } = await params;
  const r = trouverRealisation(slug);
  if (!r) notFound();
  const autres = realisations.filter((x) => x.slug !== r.slug);

  return (
    <>
      <section className="page-tete conteneur">
        <p className="fil">
          <Link href="/">Accueil</Link> / <Link href="/realisations">Réalisations</Link> / {r.nom}
        </p>
        <span className="surtitre">
          {r.type} · {r.lieu}
        </span>
        <h1>{r.nom}</h1>
        <p className="resultat">{r.resultat}</p>
      </section>

      <section className="section conteneur" style={{ paddingTop: 24 }}>
        <div className="deux-colonnes">
          <div className="cadre-video" style={{ maxWidth: 360, width: "100%", margin: "0 auto" }}>
            <VideoAuto src={r.video} poster={r.poster} titre={`Vidéo ${r.nom}`} />
          </div>
          <div>
            <h2>Avant</h2>
            <p className="chapeau">{r.avant}</p>
            <h2>Après</h2>
            <p className="chapeau">{r.apres}</p>
            <h2>Ce qui a été fait</h2>
            <ul className="liste-coches">
              {r.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className="boutons" style={{ marginTop: 24 }}>
              <a className="bouton bouton-contour" href={r.url} target="_blank" rel="noopener noreferrer">
                Voir {r.urlAffichee}
              </a>
              <Link className="bouton bouton-plein" href="/contact">
                Je veux la même chose
              </Link>
            </div>
            <p style={{ marginTop: 24, color: "var(--texte-3)" }}>
              Services utilisés :{" "}
              {r.services.map((cle, i) => {
                const s = trouverService(cle)!;
                return (
                  <span key={cle}>
                    {i > 0 && ", "}
                    <Link className="lien-fleche" href={`/services/${cle}`}>
                      {s.titreCourt}
                    </Link>
                  </span>
                );
              })}
            </p>
          </div>
        </div>
      </section>

      <section className="section conteneur">
        <h2>Autres réalisations</h2>
        <div className="grille-services">
          {autres.map((a) => (
            <Link key={a.slug} href={`/realisations/${a.slug}`} className="carte" style={{ textDecoration: "none" }}>
              <span className="surtitre">{a.type}</span>
              <h3>{a.nom}</h3>
              <p>{a.resultat}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
