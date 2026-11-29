import StorefrontBreadcrumbs from "@/components/StorefrontBreadcrumbs";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { deliveryRuleText } from "@/lib/pricing";
import { getT, getSiteInfo } from "@/lib/site";
import { Lang, t } from "@/lib/constants";
import { getAllProducts, getAllBundles, getCategories } from "@/lib/data";
import ShopCatalog from "@/components/ShopCatalog";
import AnimatedTitle from "@/components/motion/AnimatedTitle";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang === "ur" ? "ur" : "en";
  return pageMetadata(lang, "/shop", lang === "ur"
    ? { title: "پاکستان میں مصالحے آن لائن خریدیں", description: "آورا فوڈز کے مصالحے، مسالہ مکس اور بنڈلز دیکھیں۔ پیک سائز، قیمت اور ڈیلیوری کی معلومات معلوم کریں۔" }
    : { title: "Buy Spices Online in Pakistan", description: "Shop Aura Foods spices, masala blends and bundles. Compare pack sizes and prices and check delivery before ordering." });
}

export default async function ShopPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: rawLang } = await params;
  const lang = (rawLang === "ur" ? "ur" : "en") as Lang;
  const [d, products, bundles, categories, site] = await Promise.all([
    getT(lang), getAllProducts(), getAllBundles(), getCategories(), getSiteInfo(),
  ]);

  const ur = lang === "ur";
  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <StorefrontBreadcrumbs lang={lang} trail={[{ name: d.nav_shop, path: "/shop" }]} />
      <AnimatedTitle tag="h1" text={d.nav_shop} lang={lang} align="start" className="font-heritage text-4xl md:text-5xl mb-8" />
      <p className="mb-7 max-w-2xl text-cinnamon/80">
        {ur
          ? "پاکستان میں آورا فوڈز کے مصالحے اور مسالہ مکس آن لائن خریدیں۔ زمرہ منتخب کریں اور ہر پروڈکٹ پر دستیاب پیک سائز، قیمت اور استعمال کی تفصیل دیکھیں۔"
          : "Shop Aura Foods spices and masala blends online in Pakistan. Choose a category, then open a product to check available pack sizes, prices and cooking uses."}
      </p>
      <ShopCatalog products={products} bundles={bundles} categories={categories} lang={lang} />
      <section className="mt-12 max-w-2xl space-y-3" aria-labelledby="ordering-guide">
        <h2 id="ordering-guide" className="font-heritage text-2xl">
          {ur ? "مصالحوں کا آرڈر اور ڈیلیوری" : "Ordering spices and delivery"}
        </h2>
        <p>{deliveryRuleText(lang, site.delivery)}</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm underline">
          <li><Link href={"/" + lang + "/policy/shipping-policy"}>{ur ? "ڈیلیوری پالیسی" : "Delivery policy"}</Link></li>
          <li><Link href={"/" + lang + "/faq"}>{ur ? "عام سوالات" : "Ordering FAQs"}</Link></li>
          <li><Link href={"/" + lang + "/wholesale"}>{ur ? "ہول سیل مصالحے" : "Wholesale spices"}</Link></li>
        </ul>
      </section>
    </main>
  );
}
