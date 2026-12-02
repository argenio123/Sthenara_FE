import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";

/** One <title> ("Page not found · Sthenara"); Next adds noindex to every 404. */
export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist on the Sthenara site.",
  alternates: { canonical: null },
  // Replaces the root openGraph so no og:url points at the internal "/_not-found" path.
  openGraph: { type: "website", siteName: "Sthenara" },
};

export default function NotFound() {
  return (
    <Section
      as="h1"
      eyebrow="404"
      title="Page not found"
      intro={<p>We can&apos;t find that page. It may have moved, or the link may be wrong.</p>}
    >
      <div className="flex flex-wrap gap-3">
        <Button href="/" variant="secondary">
          Home
        </Button>
        <Button href="/locations" variant="secondary">
          Locations
        </Button>
        <Button href="/book">Book</Button>
      </div>
    </Section>
  );
}
