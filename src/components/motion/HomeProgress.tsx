"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/constants";

const sections = ["home-intro", "home-selection", "home-promise", "home-reviews", "home-finish"];

export default function HomeProgress({ lang }: { lang: Lang }) {
  const [step, setStep] = useState(1);

  useEffect(() => {
    const elements = sections.map((id) => document.getElementById(id));
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.55;
      setStep(elements.reduce((current, element, index) =>
        element && element.getBoundingClientRect().top < line ? index + 1 : current, 1));
    };
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      role="progressbar"
      aria-label={lang === "ur" ? "ہوم پیج پر پیش رفت" : "Homepage reading progress"}
      aria-valuemin={1}
      aria-valuemax={sections.length}
      aria-valuenow={step}
      className="pointer-events-none fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] start-2 z-30 flex gap-1.5 rounded-full bg-cream/95 px-2.5 py-2 shadow-sm xl:bottom-auto xl:start-auto xl:end-4 xl:top-1/2 xl:-translate-y-1/2 xl:flex-col xl:gap-2 xl:py-3 print:hidden"
    >
      {sections.map((id, index) => (
        <span key={id} aria-hidden="true" className={"h-2 w-2 rounded-full border border-cinnamon/50 motion-safe:transition-colors motion-safe:duration-200 " + (index < step ? "bg-cinnamon" : "bg-transparent")} />
      ))}
    </div>
  );
}
