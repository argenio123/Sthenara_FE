import type { MetadataRoute } from "next";
import { locationPages } from "@/content/site";
import { cabinTypes } from "@/content/cabins";
import { settings } from "@/content/settings";

import { SITE_URL as siteUrl } from "@/lib/siteUrl";

/** Every public route. Location pages (open sites and planned areas) come from locationPages, like generateStaticParams. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/the-cabin",
    ...cabinTypes.map((c) => `/the-cabin/${c.slug}`),
    "/locations",
    ...settings.map((s) => `/places/${s.slug}`),
    ...locationPages.map((l) => `/locations/${l.slug}`),
    "/before-you-go",
    "/groups",
    "/about",
    "/book",
    "/host",
    "/gift",
    "/privacy",
  ];
  return paths.map((path) => ({ url: path === "/" ? siteUrl : `${siteUrl}${path}` }));
}
