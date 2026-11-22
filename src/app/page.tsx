import Contexte3D from "@/composants/3d/Contexte3D";
import HeroCarrousel from "@/composants/sections/HeroCarrousel";
import Portant from "@/composants/sections/Portant";
import EssayerProjet from "@/composants/sections/EssayerProjet";
import SiteQuiTravaille from "@/composants/sections/SiteQuiTravaille";
import TicketTarifs from "@/composants/sections/TicketTarifs";
import Comparateur from "@/composants/ui/Comparateur";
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

      {/* 1. Hero : carrousel 3D des services */}
      <HeroCarrousel />

      {/* 2. Services : portant et fiche produit */}
      <Portant />

      {/* 3. Réalisations : cabine d'essayage */}
      <EssayerProjet />

      {/* 4. Avant / après */}
      <section className="section" id="avant-apres" aria-labelledby="titre-avant-apres">
        <div className="conteneur avant-apres">
          <div>
            <span className="surtitre" data-revele>
              Avant / après
            </span>
            <h2 id="titre-avant-apres" data-revele>
              Une simple photo peut devenir une publicité qui vend&nbsp;!
            </h2>
            <p className="chapeau" data-revele>
              À gauche, l&apos;image fixe. À droite, la même marque en pub animée. Glisse la barre jaune, ou lance la vidéo.
            </p>
          </div>
          <Comparateur imageAvant="/videos/midyk-debut.jpg" video="/videos/midyk.mp4" poster="/videos/midyk.jpg" />
        </div>
      </section>

      {/* 5. Un site qui travaille pour toi */}
      <SiteQuiTravaille />

      {/* 6. Méthode */}
      <section className="section" id="methode" aria-labelledby="titre-methode">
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

      {/* 7. Tarifs */}
      <TicketTarifs />

      {/* 8. Questions fréquentes */}
      <section className="section" id="faq" aria-labelledby="titre-faq">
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

      {/* 9. Contact */}
      <section className="section" id="contact" aria-labelledby="titre-contact">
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
    </Contexte3D>
  );
}
