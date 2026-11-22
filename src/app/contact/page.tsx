import type { Metadata } from "next";
import Link from "next/link";
import FormulaireDevis from "@/composants/ui/FormulaireDevis";
import { contact, lienInstagram, lienTiktok, lienWhatsapp } from "@/donnees/config";

export const metadata: Metadata = {
  title: "Contact et devis",
  description: "Demande ton devis gratuit à Midyk Dev : pub animée, site vitrine, boutique e-commerce. Réponse sous 24 h sur WhatsApp ou par e-mail.",
  alternates: { canonical: "/contact" },
};

export default function PageContact() {
  return (
    <>
      <section className="page-tete conteneur">
        <p className="fil">
          <Link href="/">Accueil</Link> / Contact
        </p>
        <span className="surtitre">Devis gratuit</span>
        <h1>
          Tu vends un produit ? <span className="accent">Parlons-en.</span>
        </h1>
        <p className="chapeau">Réponse sous 24 h. Prix en FCFA et en euros.</p>
      </section>
      <section className="section conteneur" style={{ paddingTop: 0 }}>
        <div className="deux-colonnes">
          <div className="appel-final">
            <h2>Ta demande de devis</h2>
            <FormulaireDevis />
          </div>
          <div>
            <h2>Ou écris-moi directement</h2>
            <ul className="liste-coches">
              <li>
                WhatsApp :{" "}
                <a className="lien-fleche" href={lienWhatsapp()} target="_blank" rel="noopener noreferrer">
                  {contact.whatsappAffiche}
                </a>
              </li>
              <li>
                E-mail :{" "}
                <a className="lien-fleche" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </li>
              <li>
                TikTok :{" "}
                <a className="lien-fleche" href={lienTiktok} target="_blank" rel="noopener noreferrer">
                  @{contact.tiktok}
                </a>{" "}
                (devis en DM)
              </li>
              {lienInstagram && (
                <li>
                  Instagram :{" "}
                  <a className="lien-fleche" href={lienInstagram} target="_blank" rel="noopener noreferrer">
                    @{contact.instagram}
                  </a>
                </li>
              )}
            </ul>
            <p className="chapeau">Basé à Lyon. Je travaille en ligne avec des clients en France, au Sénégal et dans toute l&apos;Afrique francophone.</p>
          </div>
        </div>
      </section>
    </>
  );
}
