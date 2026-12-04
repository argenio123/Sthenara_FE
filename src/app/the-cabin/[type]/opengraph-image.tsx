import { cabinTypes, getCabinType } from "@/content/cabins";
import { cabinShareCard } from "@/lib/pageMeta";
import { SHARE_SIZE, SHARE_TYPE, shareImage } from "@/lib/shareImage";

/** Each cabin type page's own share image (4 Dec 2026): its photo, name and key facts (lib/shareImage.tsx). */
export const contentType = SHARE_TYPE;

/** One image per cabin type, made at build time. */
export function generateStaticParams() {
  return cabinTypes.map((c) => ({ type: c.slug }));
}

/** Gives each page's image its own alt text. */
export function generateImageMetadata({ params }: { params: { type: string } }) {
  const cabin = getCabinType(params.type);
  return [{ id: "share", size: SHARE_SIZE, contentType, alt: cabin ? cabinShareCard(cabin).alt : "A Sthenara cabin on wheels" }];
}

export default async function Image({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const cabin = getCabinType(type);
  if (!cabin) throw new Error(`No cabin type "${type}"`);
  return shareImage(cabinShareCard(cabin));
}
