"use client";

import { useRef, useState } from "react";
import AddToCartButton from "./AddToCartButton";
import type { Lang } from "@/lib/constants";
import type { GrammageOption } from "@/lib/grammage";

export default function ProductPurchase({ options, product, label, addedLabel, sizeLabel = "Size", oldPrice, lang }: {
  options: GrammageOption[];
  product: { id: number; slug: string; name: string; image: string };
  label: string;
  addedLabel: string;
  sizeLabel?: string;
  oldPrice?: number | null;
  lang: Lang;
}) {
  const priceRef = useRef<HTMLSpanElement>(null);
  const [selectedLabel, setSelectedLabel] = useState(options[0]?.label ?? "");
  const selected = options.find((option) => option.label === selectedLabel) ?? options[0];

  if (!selected) return null;
  const ur = lang === "ur";
  const maxPrice = Math.max(1, ...options.map((option) => option.price));

  async function chooseSize(label: string) {
    if (label === selected.label) return;
    setSelectedLabel(label);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const { waapi } = await import("animejs");
      if (priceRef.current?.dataset.size === label) {
        waapi.animate(priceRef.current, { translateY: [3, 0], duration: 160 });
      }
    } catch {
      // Price and size selection work independently of the animation.
    }
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <span className="text-sm opacity-70">{sizeLabel}</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={sizeLabel}>
          {options.map((option) => {
            const isSelected = option.label === selected.label;
            return (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => void chooseSize(option.label)}
                className={`min-h-11 border rounded-lg px-3 py-2 text-sm transition-colors ${isSelected ? "border-cinnamon bg-cinnamon text-white" : "border-cinnamon/20 bg-white hover:border-cinnamon"}`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <span ref={priceRef} data-size={selected.label} aria-live="polite" className="inline-block text-2xl font-semibold tabular-nums text-chili">Rs. {selected.price}</span>
          {oldPrice && oldPrice > selected.price && selected.label === options[0]?.label ? <span className="line-through opacity-50">Rs. {oldPrice}</span> : null}
        </div>
      </div>
      {options.length > 1 && (
        <details className="rounded-xl border border-chili/20 bg-white px-4">
          <summary className="cursor-pointer py-3 text-sm font-semibold text-chili">
            {ur ? "پیک سائز اور قیمتوں کا موازنہ" : "Compare pack sizes and prices"}
          </summary>
          <ul className="space-y-2 pb-3">
            {options.map((option) => {
              const active = option.label === selected.label;
              return (
                <li key={option.label}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => void chooseSize(option.label)}
                    className="w-full rounded-lg border border-cinnamon/10 p-2 text-start text-sm hover:border-chili/40 aria-pressed:border-chili aria-pressed:bg-chili/5"
                  >
                    <span className="flex flex-wrap justify-between gap-x-3">
                      <span>{option.label}</span>
                      <span className="font-semibold tabular-nums">Rs. {option.price}</span>
                    </span>
                    <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-cinnamon/10">
                      <span className="block h-full rounded-full bg-chili/80" style={{ width: Math.max(0, option.price) / maxPrice * 100 + "%" }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      )}
      <AddToCartButton
        product={{ ...product, name: `${product.name} (${selected.label})`, price: selected.price, variant: selected.label }}
        label={label}
        addedLabel={addedLabel}
        allowQuantity
      />
    </div>
  );
}