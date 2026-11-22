import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FormulaireDevis from "@/composants/ui/FormulaireDevis";
import VideoAuto from "@/composants/ui/VideoAuto";
import BoutonAjouterDevis from "@/composants/ui/BoutonAjouterDevis";
import { services, trouverService } from "@/donnees/services";
import { trouverRealisation } from "@/donnees/realisations";
import { enEuros, formaterFcfa, tarifsFcfa } from "@/donnees/tarifs";
import { site, urlSite } from "@/donnees/config";

type Props = { params: Promise<{ cle: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ cle: s.cle }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cle } = await params;
  const service = trouverService(cle);
  if (!service) return {};
  return {
    title: service.titre,
    description: service.metaDescription,
    alternates: { canonical: `/services/${service.cle}` },
    openGraph: { title: `${service.titre} | Midyk Dev`, description: service.metaDescription },
  };
}

export default async function PageService({ params }: Props) {
  const { cle } = await params;
  const service = trouverService(cle);
  if (!service) notFound();
  const realisation = service.realisationLiee ? trouverRealisation(service.realisationLiee) : undefined;
  const fcfa = tarifsFcfa[service.cle];

  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.titre,
    description: service.metaDescription,
    provider: { "@type": "ProfessionalService", name: site.nom, url: urlSite },
    areaServed: ["FR", "SN"],
    offers: { "@type": "Offer", price: fcfa, priceCurrency: "XOF", description: "Prix de départ" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees) }} />
      <section className="page-tete conteneur">
        <p className="fil">
          <Link href="/">Accueil</Link> / <Link href="/#services">Services</Link> / {service.titreCourt}
        </p>
        <span className="surtitre">{service.titre}</span>
        <h1>{service.accroche}</h1>
        <p className="chapeau">{service.phrase}</p>
      </section>

      <section className="section conteneur" style={{ paddingTop: 24 }}>
        <div className="deux-colonnes">
          <div>
            <h2>Ce que tu y gagnes</h2>
            <ul className="liste-coches">
              {service.benefices.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <h2>Ce que tu reçois</h2>
            <ul className="liste-coches">
              {service.livrables.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <p>
              <strong>Pour qui :</strong> {service.pourQui}
              <br />
              <strong>Délai :</strong> {service.delai}
            </p>
          </div>
          <div style={{ display: "grid", gap: 24, alignContent: "start" }}>
            <div className="encadre-prix">
              <p style={{ margin: 0, color: "var(--texte-2)" }}>À partir de</p>
              <p className="prix-grand">{formaterFcfa(fcfa)} FCFA</p>
              <p style={{ color: "var(--texte-3)" }}>environ {enEuros(fcfa)} €. Le prix final est écrit dans ton devis.</p>
              <div style={{ display: "grid", gap: 10 }}>
                <BoutonAjouterDevis cle={service.cle} />
                <Link href="#devis" className="bouton bouton-contour" style={{ width: "100%" }}>
                  Demander un devis pour ce service
                </Link>
              </div>
            </div>
            {realisation && (
              <Link href={`/realisations/${realisation.slug}`} className="carte" style={{ textDecoration: "none", display: "grid", gap: 16, gridTemplateColumns: "120px 1fr", alignItems: "center" }}>
                <div className="cadre-video">
                  <VideoAuto src={realisation.video} poster={realisation.poster} titre={`Vidéo ${realisation.nom}`} />
                </div>
                <div>
                  <span className="surtitre" style={{ marginBottom: 4 }}>Exemple</span>
                  <h3 style={{ marginBottom: 6 }}>{realisation.nom}</h3>
                  <p style={{ margin: 0 }}>{realisation.resultat}</p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="section conteneur" id="devis">
        <div className="appel-final">
          <h2>
            Ton projet : <span className="accent">{service.titreCourt.toLowerCase()}.</span>
          </h2>
          <p className="chapeau">Dis-moi ce que tu vends, je te réponds sous 24 h.</p>
          <FormulaireDevis serviceParDefaut={service.titre} />
        </div>
      </section>
    </>
  );
}
