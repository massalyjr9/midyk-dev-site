import Contexte3D from "@/composants/3d/Contexte3D";
import TicketTarifs from "@/composants/sections/TicketTarifs";
import FondLiquide from "@/composants/immersif/FondLiquide";
import HeroImmersif from "@/composants/immersif/HeroImmersif";
import BandeDefilante from "@/composants/immersif/BandeDefilante";
import ServicesDefilants from "@/composants/immersif/ServicesDefilants";
import TexteRevele from "@/composants/immersif/TexteRevele";
import ProjetsSurvol from "@/composants/immersif/ProjetsSurvol";
import Curseur from "@/composants/immersif/Curseur";
import FormulaireDevis from "@/composants/ui/FormulaireDevis";
import AnimationsScroll from "@/composants/ui/AnimationsScroll";
import { services } from "@/donnees/services";
import { faq } from "@/donnees/faq";
import { tarifsFcfa } from "@/donnees/tarifs";
import { contact, lienTiktok, site, urlSite } from "@/donnees/config";

const etapesMethode = [
  { titre: "On discute de ton projet", texte: "Tu m'expliques ton produit et ce que tu veux vendre, sur WhatsApp ou en appel." },
  { titre: "Je propose la meilleure solution", texte: "Tu reçois un devis clair : prix, délai, et ce que tu reçois." },
  { titre: "Je crée avec passion", texte: "Je t'envoie des aperçus. Tu demandes tes retouches." },
  { titre: "Tu reçois un résultat professionnel", texte: "Tes fichiers ou ton site en ligne, prêts à vendre." },
];

export default function Accueil() {
  const donneesStructurees = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: site.nom,
      description: site.description,
      slogan: site.promesse,
      url: urlSite,
      image: `${urlSite}/opengraph-image.png`,
      email: contact.email,
      telephone: `+${contact.whatsappNumero}`,
      address: { "@type": "PostalAddress", addressLocality: site.ville, addressCountry: site.pays },
      areaServed: ["FR", "SN", "Afrique francophone"],
      sameAs: [lienTiktok],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services Midyk Dev",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.titre, description: s.phrase, url: `${urlSite}/services/${s.cle}` },
          priceSpecification: { "@type": "PriceSpecification", minPrice: tarifsFcfa[s.cle], priceCurrency: "XOF" },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((q) => ({
        "@type": "Question",
        name: q.question,
        acceptedAnswer: { "@type": "Answer", text: q.reponse },
      })),
    },
  ];

  return (
    <Contexte3D>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees) }} />
      <AnimationsScroll />

      <div className="immersif">
      <FondLiquide />
      <Curseur />

      {/* Sombre : hero, bande, services */}
      <HeroImmersif />
      <BandeDefilante />
      <ServicesDefilants />

      {/* Crème : histoire Let's Go Drive, réalisations, méthode */}
      <div className="im-clair">
      <section className="section im-section">
        <div className="conteneur">
          <span className="surtitre" data-revele>
            Un site qui travaille pour toi
          </span>
          <TexteRevele texte="Let's Go Drive recevait ses réservations sur WhatsApp. Aujourd'hui, les clients réservent, paient l'acompte par Wave et les dates se bloquent toutes seules. Même quand tu dors." />
        </div>
      </section>

      <section className="section im-section" id="realisations" aria-labelledby="titre-realisations">
        <div className="conteneur">
          <span className="surtitre" data-revele>
            Réalisations
          </span>
          <h2 id="titre-realisations" data-revele>
            Des projets concrets.
          </h2>
          <ProjetsSurvol />
        </div>
      </section>

      <section className="section im-section" id="methode" aria-labelledby="titre-methode">
        <div className="conteneur">
          <span className="surtitre" data-revele>
            Méthode
          </span>
          <h2 id="titre-methode" data-revele>
            Quatre étapes, zéro surprise.
          </h2>
          <ol className="methode">
            {etapesMethode.map((e, i) => (
              <li key={e.titre}>
                <span className="methode-numero">0{i + 1}</span>
                <h3>{e.titre}</h3>
                <p>{e.texte}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      </div>

      {/* Sombre : tarifs sur le fond liquide */}
      <TicketTarifs />

      {/* Crème : questions et contact */}
      <div className="im-clair">
      <section className="section im-section" id="faq" aria-labelledby="titre-faq">
        <div className="conteneur">
          <span className="surtitre" data-revele>
            Questions fréquentes
          </span>
          <h2 id="titre-faq" data-revele>
            Tu te demandes peut-être...
          </h2>
          <div className="faq">
            {faq.map((q) => (
              <details key={q.question}>
                <summary>{q.question}</summary>
                <p>{q.reponse}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section im-section" id="contact" aria-labelledby="titre-contact">
        <div className="conteneur">
          <div className="appel-final" data-revele>
            <span className="surtitre">Devis gratuit, réponse sous 24 h</span>
            <h2 id="titre-contact">
              Prêt à passer <span className="accent">au niveau supérieur&nbsp;?</span>
            </h2>
            <p className="chapeau">Dis-moi ce que tu vends. Prix en FCFA et en euros.</p>
            <FormulaireDevis />
          </div>
        </div>
      </section>
      </div>
      </div>
    </Contexte3D>
  );
}
