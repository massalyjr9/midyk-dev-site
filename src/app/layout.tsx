import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import EnTete from "@/composants/ui/EnTete";
import PiedDePage from "@/composants/ui/PiedDePage";
import WhatsappFlottant from "@/composants/ui/WhatsappFlottant";
import DefilementFluide from "@/lib/defilement";
import PanierProvider from "@/lib/panierDevis";
import PanierDevis from "@/composants/ui/PanierDevis";
import { site, urlSite } from "@/donnees/config";

const police = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--police",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(urlSite),
  title: {
    default: "Midyk Dev | Pubs animées et sites qui vendent",
    template: "%s | Midyk Dev",
  },
  description: site.description,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: site.nom,
    title: "Midyk Dev | Je fais vendre tes produits en ligne",
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
  robots: site.mentionsCompletes ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F4EFE6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={police.variable}>
      <body>
        <PanierProvider>
          <a className="lien-evitement" href="#contenu">
            Aller au contenu
          </a>
          <EnTete />
          <main id="contenu">{children}</main>
          <PiedDePage />
          <WhatsappFlottant />
          <PanierDevis />
          <DefilementFluide />
        </PanierProvider>
      </body>
    </html>
  );
}
