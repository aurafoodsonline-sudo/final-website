import Link from "next/link";
import Image from "next/image";
import { Lang } from "@/lib/constants";
import AddToCartButton from "./AddToCartButton";

export default function BundleCard({ bundle, lang }: { bundle: any; lang: Lang }) {
  const name = lang === "ur" ? bundle.nameUr : bundle.nameEn;
  return (
    <Link data-depth="card" href={`/${lang}/bundle/${bundle.slug}`} className="storefront-card group block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-chili">
      <div
        className="storefront-card-body relative overflow-hidden h-full rounded-xl border border-cinnamon/15 bg-cardamom/10 transition-colors group-hover:border-chili/45"
      >
      <div className="relative aspect-square overflow-hidden bg-cream">
        <Image src={bundle.image || "/images/logo.jpg"} alt={name} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-contain" />
      </div>
      <div className="p-3 sm:p-4">
        <span className="mb-2 inline-block rounded-full bg-cinnamon px-2 py-1 text-xs text-white">{lang === "ur" ? "بنڈل" : "Bundle"}</span>
        <h3 className="font-heritage text-lg leading-snug">{name}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-2">
          <span className="text-chili font-semibold">Rs. {bundle.price}</span>
          {bundle.oldPrice ? <span className="text-sm line-through opacity-50">Rs. {bundle.oldPrice}</span> : null}
        </div>
        {bundle.websiteStockStatus !== "out_of_stock" && (
          <div className="mt-3">
            <AddToCartButton product={{ id: bundle.id, slug: bundle.slug, name, price: bundle.price, image: bundle.image || "/images/logo.jpg", type: "bundle" }} label={lang === "ur" ? "کارٹ میں شامل کریں" : "Add to cart"} addedLabel={lang === "ur" ? "شامل ہو گیا ✓" : "Added ✓"} size="sm" />
          </div>
        )}
      </div>
      </div>
    </Link>
  );
}