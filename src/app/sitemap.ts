import type { MetadataRoute } from "next";
import { site } from "@/content/site";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/** Every public route. Location pages come from site.locations, like generateStaticParams. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/the-cabin",
    "/locations",
    ...site.locations.map((l) => `/locations/${l.slug}`),
    "/before-you-go",
    "/groups",
    "/about",
    "/book",
    "/host",
  ];
  return paths.map((path) => ({ url: path === "/" ? siteUrl : `${siteUrl}${path}` }));
}
