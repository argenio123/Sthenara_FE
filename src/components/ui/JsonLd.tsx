/**
 * One JSON-LD block, rendered as the Next.js JSON-LD guide recommends (node_modules/next/dist/docs/01-app/02-guides/
 * json-ld.md): a script tag in the page, with "<" escaped so no value can close the tag. Renders nothing for null.
 */
export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
