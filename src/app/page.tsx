import type { Metadata } from "next";
import { AtAGlance } from "@/components/home/AtAGlance";
import { BeforeYouGoLink } from "@/components/home/BeforeYouGoLink";
import { Benefits } from "@/components/home/Benefits";
import { CabinTeaser } from "@/components/home/CabinTeaser";
import { FirstSite } from "@/components/home/FirstSite";
import { Hero } from "@/components/home/Hero";
import { HowAStayWorks } from "@/components/home/HowAStayWorks";
import { SceneryStrip } from "@/components/home/SceneryStrip";

export const metadata: Metadata = {
  // absolute: the layout's "%s · Sthenara" template does not apply to its own segment's page.
  title: { absolute: "Sthenara: cabin stays in the Philippines" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <AtAGlance />
      <HowAStayWorks />
      <Benefits />
      <CabinTeaser />
      <SceneryStrip />
      <FirstSite />
      <BeforeYouGoLink />
    </>
  );
}
