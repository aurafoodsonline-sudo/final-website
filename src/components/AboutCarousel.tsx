"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const SLIDES = [
  "/images/about/slide-1.jpg.jpeg",
  "/images/about/slide-2.jpg.jpeg",
  "/images/about/slide-3.jpg.jpeg",
  "/images/about/slide-4.jpg.jpeg",
  "/images/about/slide-5.jpg.jpeg",
];

export default function AboutCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);

  const images = useRef<(HTMLImageElement | null)[]>([]);
  const request = useRef(0);

  async function showSlide(index: number) {
    const next = (index + SLIDES.length) % SLIDES.length;
    const token = ++request.current;
    if (next === activeSlide) return;
    try {
      await images.current[next]?.decode();
      if (request.current === token) setActiveSlide(next);
    } catch {
      // Keep the current slide visible when the requested image cannot be loaded.
    }
  }

  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl border border-cinnamon/10 bg-white shadow-sm">
      {SLIDES.map((src, index) => (
        <Image
          key={src}
          ref={(image) => { images.current[index] = image; }}
          src={src}
          alt={`Aura Foods story slide ${index + 1}`}
          fill
          priority={index === 0}
          aria-hidden={index !== activeSlide}
          sizes="(max-width: 415px) calc(100vw - 32px), 384px"
          className={`object-contain ${index === activeSlide ? "visible" : "invisible"}`}
        />
      ))}
      <button
        type="button"
        onClick={() => void showSlide(activeSlide - 1)}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-cinnamon/80 px-3 py-2 text-xl text-cream shadow-md"
      >
        &#8249;
      </button>
      <button
        type="button"
        onClick={() => void showSlide(activeSlide + 1)}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-cinnamon/80 px-3 py-2 text-xl text-cream shadow-md"
      >
        &#8250;
      </button>
      <div className="absolute inset-x-0 bottom-1 flex justify-center">
        {SLIDES.map((src, index) => (
          <button
            key={src}
            type="button"
            onClick={() => void showSlide(index)}
            aria-label={`Show slide ${index + 1}`}
            aria-current={index === activeSlide ? "true" : undefined}
            className="gallery-slide-button group grid h-11 w-11 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-chili"
          >
            <span aria-hidden="true" className="h-2 w-5 scale-x-50 rounded-full border border-cinnamon bg-cream group-aria-[current=true]:scale-x-100 group-aria-[current=true]:bg-cinnamon motion-safe:transition-transform motion-safe:duration-200" />
          </button>
        ))}
      </div>
    </div>
  );
}
