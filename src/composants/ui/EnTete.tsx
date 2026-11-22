import Image from "next/image";
import Link from "next/link";
import { BoutonPanier } from "./PanierDevis";

export default function EnTete() {
  return (
    <header className="entete">
      <div className="conteneur entete-interieur">
        <Link href="/" className="logo" aria-label="Midyk Dev, accueil">
          <Image src="/images/logo-md-bordeaux.png" alt="" width={120} height={120} priority />
          <span>Midyk Dev</span>
        </Link>
        <nav className="nav-principale" aria-label="Navigation principale">
          <Link href="/#services">Services</Link>
          <Link href="/#realisations">Réalisations</Link>
          <Link href="/#tarifs">Tarifs</Link>
          <Link href="/#faq">Questions</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
        <BoutonPanier />
      </div>
    </header>
  );
}
