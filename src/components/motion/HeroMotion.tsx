"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Hero stage: the banner image slowly zooms out and drifts as you scroll, while the
 * copy floats up and fades — a cinematic parallax exit into the page, with a 3D tilt on wide screens.
 */
export default function HeroMotion({ image, children, className = "" }: { image: ReactNode; children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      tl.fromTo("[data-hero-img]", { scale: 1.12, yPercent: 0 }, { scale: 1, yPercent: 8, ease: "none" }, 0)
        .to("[data-hero-copy]", { yPercent: -35, autoAlpha: 0, ease: "none" }, 0);

      // 3D: on wide screens the banner also tilts back into depth as you scroll away from it.
      if (window.matchMedia("(min-width: 768px)").matches) {
        tl.fromTo(
          "[data-hero-img]",
          { rotateX: 0, transformPerspective: 1400, transformOrigin: "50% 0%" },
          { rotateX: 14, ease: "none" },
          0,
        );
      }

      // Intro: image settles in on load.
      gsap.from("[data-hero-img]", { opacity: 0.85, duration: 0.8, ease: "power2.out" });
    },
    { scope: root },
  );

  return (
    <div ref={root} data-no-reveal className={className}>
      <div data-hero-img className="absolute inset-0 will-change-transform">{image}</div>
      <div data-hero-copy className="absolute inset-0">{children}</div>
    </div>
  );
}
