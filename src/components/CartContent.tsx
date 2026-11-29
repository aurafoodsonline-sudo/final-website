"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCart, type CartItem } from "@/lib/cart";
import type { Lang } from "@/lib/constants";

export function useCart(live = true) {
  const [items, setItems] = useState<CartItem[] | null>(null);

  useEffect(() => {
    const update = () => setItems(getCart());
    update();
    if (!live) return;
    window.addEventListener("cart-updated", update);
    return () => window.removeEventListener("cart-updated", update);
  }, [live]);

  return items;
}

export function CartLoadingSpace() {
  return <div aria-hidden="true" className="h-[9.5rem]" />;
}

export function EmptyCart({ lang, shopLabel }: { lang: Lang; shopLabel: string }) {
  return (
    <div className="text-center py-10">
      <p className="opacity-70 mb-6">{lang === "ur" ? "آپ کا کارٹ خالی ہے۔" : "Your cart is empty."}</p>
      <Link href={`/${lang}/shop`} className="bg-chili text-white px-6 py-3 rounded-full font-medium">{shopLabel}</Link>
    </div>
  );
}
