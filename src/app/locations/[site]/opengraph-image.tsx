import { getLocation, locationPages } from "@/content/site";
import { locationShareCard } from "@/lib/pageMeta";
import { SHARE_SIZE, SHARE_TYPE, shareImage } from "@/lib/shareImage";

/** Each location page's own share image (4 Dec 2026): its photo, name and drive time (lib/shareImage.tsx). */
export const contentType = SHARE_TYPE;

/** One image per location page, made at build time. */
export function generateStaticParams() {
  return locationPages.map((l) => ({ site: l.slug }));
}

/** Gives each page's image its own alt text. */
export function generateImageMetadata({ params }: { params: { site: string } }) {
  const location = getLocation(params.site);
  const card = location ? locationShareCard(location) : undefined;
  return [{ id: "share", size: SHARE_SIZE, contentType, alt: card?.alt ?? "A Sthenara cabin site in the Philippines" }];
}

export default async function Image({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  const location = getLocation(site);
  const card = location ? locationShareCard(location) : undefined;
  if (!card) throw new Error(`No share card for location "${site}"`);
  return shareImage(card);
}
