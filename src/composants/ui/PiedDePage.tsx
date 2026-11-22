import Link from "next/link";
import { contact, lienInstagram, lienTiktok, lienWhatsapp } from "@/donnees/config";
import { services } from "@/donnees/services";
import { realisations } from "@/donnees/realisations";

export default function PiedDePage() {
  return (
    <footer className="pied">
      <div className="conteneur">
        <div className="pied-grille">
          <div>
            <h2>Midyk Dev</h2>
            <p>Pubs produits animées et sites qui vendent. Basé à Lyon, pour la France, le Sénégal et l&apos;Afrique francophone.</p>
          </div>
          <div>
            <h2>Services</h2>
            <ul>
              {services.map((s) => (
                <li key={s.cle}>
                  <Link href={`/services/${s.cle}`}>{s.titreCourt}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Réalisations</h2>
            <ul>
              {realisations.map((r) => (
                <li key={r.slug}>
                  <Link href={`/realisations/${r.slug}`}>{r.nom}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={lienWhatsapp()} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <a href={lienTiktok} target="_blank" rel="noopener noreferrer">
                  TikTok @{contact.tiktok}
                </a>
              </li>
              {lienInstagram && (
                <li>
                  <a href={lienInstagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <p className="pied-bas">
          © {new Date().getFullYear()} Midyk Dev. <Link href="/mentions-legales">Mentions légales</Link> ·{" "}
          <Link href="/confidentialite">Confidentialité</Link>
        </p>
      </div>
    </footer>
  );
}
