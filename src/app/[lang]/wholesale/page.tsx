import StorefrontBreadcrumbs from "@/components/StorefrontBreadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { getT, getSiteInfo } from "@/lib/site";
import { Lang } from "@/lib/constants";
import { getAllProducts } from "@/lib/data";
import { WHOLESALE_VARIANT } from "@/lib/pricing";
import AddToCartButton from "@/components/AddToCartButton";
import Image from "next/image";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang === "ur" ? "ur" : "en";
  return pageMetadata(lang, "/wholesale", lang === "ur"
    ? { title: "ہول سیل مصالحے", description: "آورا فوڈز کے ہول سیل مصالحے دیکھیں اور بڑی مقدار کے آرڈرز کے لیے رابطہ کریں۔" }
    : { title: "Wholesale Spices", description: "Browse Aura Foods spices available for wholesale and contact us for bulk orders." });
}

export default async function WholesalePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: rawLang } = await params;
  const lang = (rawLang === "ur" ? "ur" : "en") as Lang;
  const d = await getT(lang);
  const products = (await getAllProducts()).filter((p) => p.wholesaleEligible);
  return (
    <main className="max-w-6xl mx-auto px-4 py-14">
      <StorefrontBreadcrumbs lang={lang} trail={[{ name: d.nav_wholesale, path: "/wholesale" }]} />
      <p data-reveal="fade" className="text-xs uppercase tracking-wide text-chili mb-2 text-center">{d.wholesale_badge}</p>
      <h1 data-reveal="up" className="font-heritage text-3xl md:text-4xl mb-3 text-center">{d.wholesale_title}</h1>
      <div data-reveal="zoom" className="text-center mb-10">
        <a href={(await getSiteInfo()).whatsappUrl} className="inline-block bg-cardamom text-white px-6 py-3 rounded-full font-medium">{d.wholesale_cta}</a>
      </div>
      <h2 data-reveal="up" className="font-heritage text-2xl mb-2">{d.wholesale_catalog}</h2>
      <p className="opacity-70 text-sm mb-6">{d.wholesale_note}</p>
      <div data-reveal="stagger" className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {products.map((p) => {
          const name = lang === "ur" ? p.nameUr : p.nameEn;
          const image = p.image || "/images/logo.jpg";
          const available = p.websiteStockStatus !== "out_of_stock" && !!p.wholesalePrice;
          return (
            <div key={p.id} className="group rounded-2xl bg-white/70 border border-cinnamon/10 overflow-hidden transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_22px_45px_-22px_rgba(74,44,29,0.55)]">
              <div className="relative aspect-square overflow-hidden"><Image src={image} alt={name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.07]" /></div>
              <div className="p-4">
                <h3 className="font-heritage text-base">{name}</h3>
                <p className="text-sm opacity-70">1kg — {p.wholesalePrice ? `Rs. ${p.wholesalePrice}` : (lang === "ur" ? "قیمت کے لیے واٹس ایپ کریں" : "Ask on WhatsApp")}</p>
                <div className="mt-2">
                  {available ? (
                    <AddToCartButton
                      product={{ id: p.id, slug: p.slug, name: `${name} (${WHOLESALE_VARIANT})`, price: p.wholesalePrice!, image, variant: WHOLESALE_VARIANT }}
                      label={d.add_to_cart}
                      addedLabel={lang === "ur" ? "شامل ہو گیا ✓" : "Added ✓"}
                      size="sm"
                    />
                  ) : p.websiteStockStatus === "out_of_stock" ? (
                    <p className="text-sm text-cinnamon font-medium">{d.out_of_stock}</p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
