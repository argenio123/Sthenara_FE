import type { MetadataRoute } from "next";

import { SITE_URL as siteUrl } from "@/lib/siteUrl";

/**
 * The site still shows sample values (src/content/site.ts), so every crawler is kept out.
 * Switch to `allow: "/"` at launch, after every sample is replaced by the owner's real fact.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
