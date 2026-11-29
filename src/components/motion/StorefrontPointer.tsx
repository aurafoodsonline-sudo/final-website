"use client";

import { useEffect, useRef } from "react";

const finePointer = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const controls = "a[href], button:enabled, summary";

export default function StorefrontPointer() {
  const accentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = accentRef.current;
    if (!node) return;
    const accent = node;

    const media = window.matchMedia(finePointer);
    let frame: number | undefined;
    let x = 0;
    let y = 0;

    function hide() {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      frame = undefined;
      if (accent.hasAttribute("data-active")) {
        accent.removeAttribute("data-active");
        window.removeEventListener("scroll", hide, true);
      }
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element) || !event.target.closest(controls)) {
        hide();
        return;
      }

      x = event.clientX;
      y = event.clientY;
      if (frame !== undefined) return;
      frame = window.requestAnimationFrame(() => {
        frame = undefined;
        // Only this overlay moves. Reading layout here would compete with scrolling.
        accent.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        if (!accent.hasAttribute("data-active")) {
          accent.setAttribute("data-active", "");
          window.addEventListener("scroll", hide, { capture: true, passive: true });
        }
      });
    }

    function stop() {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointercancel", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    }

    function sync() {
      stop();
      if (!media.matches) return;
      document.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointercancel", hide);
      document.documentElement.addEventListener("pointerleave", hide);
      window.addEventListener("blur", hide);
    }

    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return <span ref={accentRef} data-storefront-pointer aria-hidden="true" />;
}
