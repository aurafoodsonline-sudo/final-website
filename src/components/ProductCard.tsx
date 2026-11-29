"use client";
import { useT } from "@/components/SiteProvider";
import Link from "next/link";
import Image from "next/image";
import { Lang, t } from "@/lib/constants";
import AddToCartButton from "./AddToCartButton";
import { parseGrammageOptions } from "@/lib/grammage";

export default function ProductCard({ p, lang }: { p: any; lang: Lang }) {
  const d = useT(lang);
  const name = lang === "ur" ? p.nameUr : p.nameEn;
  const tagline = lang === "ur" ? p.taglineUr : p.taglineEn;
  const options = parseGrammageOptions(p.grammageOptions, p.weightLabel, p.price);
  const first = options[0];
  const image = p.image || "/images/logo.jpg";
  const alt = (lang === "ur" ? p.imageAltUr : p.imageAltEn) || name;
  const stockBadge =
    p.websiteStockStatus === "out_of_stock" ? d.out_of_stock :
    p.websiteStockStatus === "limited" ? d.limited_stock : null;
  return (
    <Link data-depth="card" href={`/${lang}/product/${p.slug}`} className="storefront-card group block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-chili">
      <div
        className="storefront-card-body relative overflow-hidden h-full rounded-xl border border-cinnamon/15 bg-white transition-colors group-hover:border-chili/45"
      >
      <div className="relative aspect-square overflow-hidden bg-cream">
        <Image src={image} alt={alt} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-contain" />
      </div>
      <div className="relative p-3 sm:p-4">
        {(p.bestSeller || stockBadge) && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {p.bestSeller && <span className="rounded-full bg-chili px-2 py-1 text-xs text-white">{d.best_sellers}</span>}
            {stockBadge && <span className="rounded-full bg-cinnamon px-2 py-1 text-xs text-white">{stockBadge}</span>}
          </div>
        )}
        <h3 className="font-heritage text-lg leading-snug">{name}</h3>
        <p className="text-sm opacity-70 mt-1">{tagline}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-2">
          <span className="text-chili font-semibold">Rs. {first.price}</span>
          <span className="text-xs opacity-60">/ {first.label}</span>
          {options.length > 1 ? <span className="text-xs opacity-60">· {options.length} {lang === "ur" ? "سائز" : "sizes"}</span> : null}
        </div>
        {p.websiteStockStatus !== "out_of_stock" && (
          <div className="mt-3">
            <AddToCartButton
              product={{ id: p.id, slug: p.slug, name: `${name} (${first.label})`, price: first.price, image, variant: first.label }}
              label={d.add_to_cart}
              addedLabel={lang === "ur" ? "شامل ہو گیا ✓" : "Added ✓"}
              size="sm"
            />
          </div>
        )}
      </div>
      </div>
    </Link>
  );
}
