"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cabinImage, cabinImageDetails } from "@/content/cabins";

/**
 * The home hero's photos (owner, 7 Dec 2026: "add more image, smooth transition"): five cabin concept photos that
 * cross-fade into each other every 7 seconds, each settling from a slow zoom while it shows (.hero-slide in
 * globals.css). The owner's chosen photo, the Panorama above the clouds, comes first and is the one preloaded.
 * The caption follows the photo. No controls on the photo (owner, 7 Dec 2026: the pause button and dots were removed);
 * the slideshow waits while the tab is hidden, and stays on the first photo for visitors who ask for reduced motion.
 */
const SLIDES = [
  {
    id: "panorama-cloud-ridge",
    caption: "the Panorama on a ridge above the clouds at sunset",
    alt: "The glass-corner Panorama cabin on its two-axle trailer, on a grassy ridge above a sea of clouds at sunset.",
  },
  { id: "gable-01", caption: `the Gable ${cabinImageDetails["gable-01"].caption}`, alt: cabinImageDetails["gable-01"].alt },
  { id: "loft-04", caption: `the Loft ${cabinImageDetails["loft-04"].caption}`, alt: cabinImageDetails["loft-04"].alt },
  { id: "basalt-02", caption: `the Basalt ${cabinImageDetails["basalt-02"].caption}`, alt: cabinImageDetails["basalt-02"].alt },
  { id: "barrel-01", caption: `the Barrel ${cabinImageDetails["barrel-01"].caption}`, alt: cabinImageDetails["barrel-01"].alt },
];

const EVERY = 7000;

export function HeroSlides() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setIndex((i) => (i + 1) % SLIDES.length);
    }, EVERY);
    return () => window.clearInterval(t);
  }, []);

  const current = SLIDES[index];

  return (
    <>
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {SLIDES.map((s, i) => (
          <div
            key={s.id}
            data-active={i === index}
            aria-hidden={i !== index}
            className="hero-slide absolute inset-0 opacity-0 transition-opacity duration-[1600ms] ease-in-out data-[active=true]:opacity-100 motion-reduce:transition-none"
          >
            <Image
              src={cabinImage(s.id)}
              alt={i === index ? s.alt : ""}
              fill
              sizes="100vw"
              preload={i === 0}
              className="object-cover object-[30%_50%] md:object-center"
            />
          </div>
        ))}
      </div>

      <p className="absolute right-3 top-3 z-10 rounded bg-basalt/80 px-2 py-1 text-xs text-shell">Concept image: {current.caption}</p>
    </>
  );
}
