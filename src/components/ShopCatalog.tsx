"use client";

import { useState } from "react";
import { Lang } from "@/lib/constants";
import ProductCard from "@/components/ProductCard";
import BundleCard from "@/components/BundleCard";

type ShopCatalogProps = {
  products: any[];
  bundles: any[];
  categories: any[];
  lang: Lang;
};

export default function ShopCatalog({ products, bundles, categories, lang }: ShopCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  async function selectCategory(category: number | null, button: HTMLButtonElement) {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const { waapi } = await import("animejs");
      if (button.isConnected && button.getAttribute("aria-pressed") === "true") {
        waapi.animate(button.querySelector("span")!, { translateY: [2, 0], duration: 140 });
      }
    } catch {
      // The filter remains usable if the optional animation chunk cannot load.
    }
  }

  const visibleProducts = selectedCategory === null
    ? products
    : products.filter((product) => product.categoryId === selectedCategory);

  return (
    <div className={`flex flex-col gap-8 md:flex-row ${lang === "ur" ? "md:flex-row-reverse" : ""}`}>
      <aside data-reveal="up" className="w-full shrink-0 md:w-56 md:sticky md:top-24 md:self-start">
        <h2 className="font-semibold mb-3">{lang === "ur" ? "زمرے" : "Categories"}</h2>
        <div className="flex gap-2 flex-wrap text-sm md:flex-col md:items-stretch">
          <button
            type="button"
            aria-pressed={selectedCategory === null}
            onClick={(event) => void selectCategory(null, event.currentTarget)}
            className={`min-h-11 text-start border rounded-lg px-3 py-2 motion-safe:transition-colors hover:border-chili/50 focus-visible:outline-chili ${selectedCategory === null ? "bg-cinnamon text-cream" : "border-cinnamon/20"}`}
          >
            <span className="inline-block">{lang === "ur" ? "تمام مصنوعات" : "All products"}</span>
          </button>
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={(event) => void selectCategory(category.id, event.currentTarget)}
                className={`min-h-11 text-start border rounded-lg px-3 py-2 motion-safe:transition-colors hover:border-chili/50 focus-visible:outline-chili ${isSelected ? "bg-cinnamon text-cream" : "border-cinnamon/20"}`}
              >
                <span className="inline-block">{lang === "ur" ? category.nameUr : category.nameEn}</span>
              </button>
            );
          })}
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        {selectedCategory === null && bundles.length > 0 && <section className="mb-8"><h2 className="font-heritage text-2xl mb-3">{lang === "ur" ? "خصوصی بنڈلز" : "Special bundles"}</h2><div data-reveal="stagger" className="grid grid-cols-2 md:grid-cols-3 gap-5">{bundles.map((bundle) => <BundleCard key={bundle.id} bundle={bundle} lang={lang} />)}</div></section>}
        {visibleProducts.length > 0 ? (
          <div data-reveal="stagger" className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {visibleProducts.map((product) => <ProductCard key={product.id} p={product} lang={lang} />)}
          </div>
        ) : (
          <p className="rounded-xl bg-white/70 p-6 text-center opacity-70">
            {lang === "ur" ? "اس زمرے میں کوئی مصنوعات نہیں ہیں۔" : "No products in this category yet."}
          </p>
        )}
      </div>
    </div>
  );
}
