import type { Metadata } from "next";
import { AtAGlance } from "@/components/home/AtAGlance";
import { BeforeYouGoLink } from "@/components/home/BeforeYouGoLink";
import { CabinTeaser } from "@/components/home/CabinTeaser";
import { FirstSite } from "@/components/home/FirstSite";
import { Hero } from "@/components/home/Hero";
import { HowAStayWorks } from "@/components/home/HowAStayWorks";

export const metadata: Metadata = {
  title: "Cabin stays in the Philippines",
};

export default function Home() {
  return (
    <>
      <Hero />
      <AtAGlance />
      <HowAStayWorks />
      <CabinTeaser />
      <FirstSite />
      <BeforeYouGoLink />
    </>
  );
}
