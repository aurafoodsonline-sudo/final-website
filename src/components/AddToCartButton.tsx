"use client";
import { addToCart } from "@/lib/cart";
import { useEffect, useRef, useState } from "react";

export default function AddToCartButton({ product, label, addedLabel, size = "md", allowQuantity = false }: { product: { id: number; slug: string; name: string; price: number; image: string; variant?: string; type?: "product" | "bundle" }; label: string; addedLabel: string; size?: "sm" | "md"; allowQuantity?: boolean }) {
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const feedbackTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(feedbackTimer.current), []);
  const sizeClass = size === "sm" ? "text-sm px-4 py-1.5" : "px-6 py-3";
  return (
    <div className="flex flex-wrap items-center gap-3"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {allowQuantity && <div className="flex items-center border border-cinnamon/20 rounded-full overflow-hidden" aria-label="Quantity">
        <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="px-3 py-1.5" aria-label="Decrease quantity">−</button>
        <span className="min-w-8 text-center">{quantity}</span>
        <button type="button" onClick={() => setQuantity((value) => Math.min(99, value + 1))} className="px-3 py-1.5" aria-label="Increase quantity">+</button>
      </div>}
      <button
        type="button"
        onClick={() => {
          addToCart({ productId: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image, qty: quantity, variant: product.variant, type: product.type ?? "product" });
          setAdded(true);
          window.clearTimeout(feedbackTimer.current);
          feedbackTimer.current = window.setTimeout(() => setAdded(false), 1500);
        }}
        aria-label={label}
        data-added={added}
        className={`storefront-cart-feedback inline-grid max-w-full rounded-full font-medium text-white motion-safe:transition-[transform,background-color] motion-safe:duration-150 motion-safe:active:scale-[.97] ${added ? "bg-cinnamon" : "bg-chili hover:bg-cinnamon"} ${sizeClass}`}
      >
        <span aria-hidden="true" className={`col-start-1 row-start-1 ${added ? "invisible" : ""}`}>{label}</span>
        <span aria-hidden="true" className={`storefront-cart-confirmation col-start-1 row-start-1 ${added ? "" : "invisible"}`}>{addedLabel}</span>
      </button>
      <span role="status" className="sr-only">{added ? addedLabel : ""}</span>
    </div>
  );
}
