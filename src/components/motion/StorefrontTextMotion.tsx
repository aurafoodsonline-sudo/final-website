"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const attribute = "data-storefront-text-motion";
const textTargets = "h1, h2, .eyebrow, :scope > p, section > p";

export default function StorefrontTextMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || !("IntersectionObserver" in window)) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px)");
    let observer: IntersectionObserver | undefined;
    const animated = new Set<Element>();

    function observeText() {
      observer?.disconnect();
      if (preference.matches) return;

      observer = new IntersectionObserver((entries, current) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          const cue = target.matches(".eyebrow") ? "accent"
            : target.matches("h1") ? "title"
            : target.matches("h2") ? "section"
            : "copy";
          target.setAttribute(attribute, cue);
          animated.add(target);
          current.unobserve(target);
        }
      }, { rootMargin: "0px 0px -24px" });

      for (const node of main!.querySelectorAll(textTargets)) {
        if (animated.has(node) || node.closest("#home-intro, form, [aria-live], [role=status]")) continue;
        if (node.matches("p:not(.eyebrow)") && (!desktop.matches || (node.textContent?.length ?? 0) > 220)) continue;
        observer.observe(node);
      }
    }

    observeText();
    preference.addEventListener("change", observeText);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", observeText);
      for (const node of animated) node.removeAttribute(attribute);
    };
  }, [pathname]);

  return null;
}
