import type { MetadataRoute } from "next";
import { site, urlSite } from "@/donnees/config";

export default function robots(): MetadataRoute.Robots {
  // Tant que les mentions légales ne sont pas complètes, le site n'est pas indexé.
  if (!site.mentionsCompletes) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${urlSite}/sitemap.xml`,
  };
}
