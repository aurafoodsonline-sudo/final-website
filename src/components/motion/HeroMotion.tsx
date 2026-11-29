"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Hero stage: the banner image slowly zooms out and drifts as you scroll, while the
 * pointer reveals a small pool of light over the spice photograph.
 */
export default function HeroMotion({ image, className = "" }: { image: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      tl.fromTo("[data-hero-img]", { scale: 1.08, yPercent: 0 }, { scale: 1, yPercent: 3, ease: "none" }, 0);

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

  function reveal(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    pointer.current = { x: event.clientX, y: event.clientY };
    if (frame.current) return;

    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0;
      const photo = root.current;
      if (!photo) return;
      const box = photo.getBoundingClientRect();
      photo.style.setProperty("--hero-light-x", (pointer.current.x - box.left) + "px");
      photo.style.setProperty("--hero-light-y", (pointer.current.y - box.top) + "px");
    });
  }

  return (
    <div ref={root} data-no-reveal onPointerMove={reveal} className={"home-spice-photo " + className}>
      <div data-hero-img className="absolute inset-0 will-change-transform">{image}</div>
      <div aria-hidden="true" className="home-spice-photo-light pointer-events-none absolute inset-0" />
    </div>
  );
}
