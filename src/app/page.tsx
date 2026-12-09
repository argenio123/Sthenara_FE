import type { Metadata } from "next";
import { BeforeYouGoLink } from "@/components/home/BeforeYouGoLink";
import { CabinTeaser } from "@/components/home/CabinTeaser";
import { FirstSite } from "@/components/home/FirstSite";
import { Hero } from "@/components/home/Hero";
import { HeroCurtain } from "@/components/home/HeroCurtain";
import { HowAStayWorks } from "@/components/home/HowAStayWorks";
import { Promises } from "@/components/home/Promises";
import { SceneryStrip } from "@/components/home/SceneryStrip";
import { Statement } from "@/components/home/Statement";
import { AtAGlance } from "@/components/home/AtAGlance";
import { HomeReviews } from "@/components/reviews/Reviews";

export const metadata: Metadata = {
  // absolute: the layout's "%s · Sthenara" template does not apply to its own segment's page.
  title: { absolute: "Sthenara: cabin stays in the Philippines" },
};

export default function Home() {
  return (
    <>
      {/* The statement slides up over the pinned hero (HeroCurtain, 9 Dec 2026, as on the BaseCamp home page). */}
      <HeroCurtain>
        <Hero />
        <Statement />
      </HeroCurtain>
      <CabinTeaser />
      <SceneryStrip />
      <FirstSite />
      <AtAGlance />
      <HowAStayWorks />
      {/* "How we look after you" (9 Dec 2026): four promises from the booking terms. */}
      <Promises />
      <HomeReviews />
      <BeforeYouGoLink />
    </>
  );
}
