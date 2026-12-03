import type { MetadataRoute } from "next";
import { locationPages } from "@/content/site";
import { cabinTypes } from "@/content/cabins";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/** Every public route. Location pages (open sites and planned areas) come from locationPages, like generateStaticParams. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/the-cabin",
    ...cabinTypes.map((c) => `/the-cabin/${c.slug}`),
    "/locations",
    ...locationPages.map((l) => `/locations/${l.slug}`),
    "/before-you-go",
    "/groups",
    "/about",
    "/book",
    "/host",
  ];
  return paths.map((path) => ({ url: path === "/" ? siteUrl : `${siteUrl}${path}` }));
}
