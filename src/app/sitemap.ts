import type { MetadataRoute } from "next";
import { urlSite } from "@/donnees/config";
import { services } from "@/donnees/services";
import { realisations } from "@/donnees/realisations";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/realisations", "/contact", "/mentions-legales", "/confidentialite"];
  return [
    ...pages.map((p) => ({ url: `${urlSite}${p}`, priority: p === "" ? 1 : 0.6 })),
    ...services.map((s) => ({ url: `${urlSite}/services/${s.cle}`, priority: 0.8 })),
    ...realisations.map((r) => ({ url: `${urlSite}/realisations/${r.slug}`, priority: 0.7 })),
  ];
}
