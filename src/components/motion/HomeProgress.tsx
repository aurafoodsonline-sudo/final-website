"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/constants";

const sections = ["home-intro", "home-selection", "home-promise", "home-reviews", "home-finish"];

export default function HomeProgress({ lang }: { lang: Lang }) {
  const [step, setStep] = useState(1);

  useEffect(() => {
    const elements = sections.map((id) => document.getElementById(id));
    const hero = elements[0];
    const header = document.querySelector<HTMLElement>("body > header");
    const measureHeader = () => {
      if (hero && header) hero.style.setProperty("--hero-header-height", `${header.offsetHeight}px`);
    };
    const headerObserver = new ResizeObserver(measureHeader);
    if (header) headerObserver.observe(header);
    measureHeader();

    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      const line = Math.round(window.innerHeight * 0.55);
      const update = () => setStep(elements.reduce((current, element, index) =>
        element && element.getBoundingClientRect().top <= line ? index + 1 : current, 1));
      observer = new IntersectionObserver(update, {
        rootMargin: `0px 0px -${window.innerHeight - line}px 0px`,
      });
      elements.forEach((element) => {
        if (element) observer?.observe(element);
      });
      update();
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      headerObserver.disconnect();
      hero?.style.removeProperty("--hero-header-height");
      observer?.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);

  return (
    <div
      role="progressbar"
      aria-label={lang === "ur" ? "ہوم پیج پر پیش رفت" : "Homepage reading progress"}
      aria-valuemin={1}
      aria-valuemax={sections.length}
      aria-valuenow={step}
      className="max-xl:aria-[valuenow=1]:opacity-0 pointer-events-none fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] start-2 z-30 flex gap-1.5 rounded-full bg-cream/95 px-2.5 py-2 shadow-sm xl:bottom-auto xl:start-auto xl:end-4 xl:top-1/2 xl:-translate-y-1/2 xl:flex-col xl:gap-2 xl:py-3 print:hidden"
    >
      {sections.map((id, index) => (
        <span key={id} aria-hidden="true" className={"h-2 w-2 rounded-full border border-cinnamon/50 motion-safe:transition-colors motion-safe:duration-200 " + (index < step ? "bg-cinnamon" : "bg-transparent")} />
      ))}
    </div>
  );
}
