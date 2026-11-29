import { pageMetadata, structuredData } from "@/lib/seo";
import { getT, getSiteInfo, getContent, getShoppingQuestions } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import ShoppingQuestions from "@/components/ShoppingQuestions";
import HomeProgress from "@/components/motion/HomeProgress";
import { DICT, Lang, SITE_NAME, SITE_URL } from "@/lib/constants";
import { getAllProducts, getAllBundles } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import BundleCard from "@/components/BundleCard";
import AnimatedTitle from "@/components/motion/AnimatedTitle";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = rawLang === "ur" ? "ur" : "en";
  const d = await getT(lang);
  const title = lang === "ur" ? "Aura Foods (آورا فوڈز) — پاکستانی مصالحے" : "Aura Foods — Pakistani Spices & Masala Blends";
  const description = d.hero_sub;
  return pageMetadata(lang, "", { title, absoluteTitle: true, description, image: "/images/home-banner.jpg" });
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: rawLang } = await params;
  const lang = (rawLang === "ur" ? "ur" : "en") as Lang;
  const [d, products, site, why, testimonials, bundles] = await Promise.all([
    getT(lang), getAllProducts(), getSiteInfo(), getContent("why"), getContent("testimonial"), getAllBundles(),
  ]);
  const questions = (await getShoppingQuestions(lang, site.delivery)).filter(({ question, answer }) => question.trim() && answer.trim()).slice(0, 3);
  const categoryCount = new Set(products.map(({ categoryId }) => categoryId).filter((id) => id != null)).size;
  const bestSellers = products.filter((p) => p.bestSeller);
  const newArrivals = products.filter((p) => p.newArrival);
  const ur = lang === "ur";
  const shopLabel = d.hero_cta === DICT[lang].hero_cta
    ? (ur ? "مصالحے خریدیں" : "Shop spices")
    : d.hero_cta;
  const finalProduct = [...bestSellers, ...products].find((product) => product.websiteStockStatus !== "out_of_stock");
  const finalName = finalProduct ? (ur ? finalProduct.nameUr || finalProduct.nameEn : finalProduct.nameEn) : "";
  const finalHref = finalProduct
    ? "/" + lang + "/product/" + encodeURIComponent(finalProduct.slug)
    : "/" + lang + "/shop";

  const grid = (items: typeof products) => (
    <div data-reveal="stagger" className="flex flex-wrap justify-center gap-4 md:gap-5">
      {items.map((p) => (
        <div key={p.id} className="w-[calc(50%-0.5rem)] md:w-[calc(25%-0.9375rem)]">
          <ProductCard p={p} lang={lang} />
        </div>
      ))}
    </div>
  );

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData({
        "@context": "https://schema.org", "@type": "WebSite", "@id": SITE_URL + "/#website",
        name: SITE_NAME, alternateName: ["AuraFoods", "aurafoods.online"], url: SITE_URL + "/", inLanguage: ["en", "ur"], publisher: { "@id": SITE_URL + "/#organization" },
      }) }} />
      <HomeProgress lang={lang} />
      <section id="home-intro" aria-labelledby="home-hero-title" className="storefront-hero">
        <div className="home-hero-stage">
          <p className="home-hero-caption">{d.hero_title}</p>
          <h1 id="home-hero-title" className="home-hero-title font-heritage">
            <span className="sr-only">{site.siteName}</span>
            <svg aria-hidden="true" viewBox="0 0 1000 150" preserveAspectRatio="none">
              <defs>
                <linearGradient id="hero-title-metal" x2="0.25" y2="1">
                  <stop offset="0" stopColor="#315257" />
                  <stop offset="0.56" stopColor="#122535" />
                  <stop offset="1" stopColor="#496769" />
                </linearGradient>
              </defs>
              <text x="500" y="112" textAnchor="middle" textLength="974" lengthAdjust="spacingAndGlyphs">
                {site.siteName}
              </text>
            </svg>
          </h1>
          <div className="home-hero-visual">
            <picture className="relative block">
              <source
                type="image/webp"
                srcSet="/images/spice-cutout-480.webp 480w, /images/spice-cutout-900.webp 900w, /images/spice-cutout-1536.webp 1536w"
                sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 861px) 78vw, (max-width: 1023px) 672px, 768px"
              />
              {/* The cutout has a 2:1 intrinsic ratio, so it reserves space before decoding. */}
              <img
                src="/images/spice-cutout-900.webp"
                alt={ur ? "پیتل کی ہاون دستے کے ساتھ آورا فوڈز کے مصالحے" : "Aura Foods spices arranged around an antique brass mortar and pestle"}
                width={900}
                height={450}
                fetchPriority="high"
                className="block h-auto w-full"
              />
            </picture>
          </div>
        </div>
        <div className="home-hero-footer">
          <nav aria-label={ur ? "آورا فوڈز کی خریداری" : "Shop and explore Aura Foods"} className="home-hero-dock">
            <Link href={"/" + lang + "/shop"} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-chili px-5 py-2 font-semibold text-white hover:bg-cinnamon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chili">
              {shopLabel}<span aria-hidden="true">{ur ? "←" : "→"}</span>
            </Link>
            <Link className="home-hero-secondary" href={"/" + lang + "/about"}>{d.hero_cta2}</Link>
            <Link className="home-hero-secondary" href={"/" + lang + "/faq"}>{d.nav_faq}</Link>
            <Link className="home-hero-secondary" href={"/" + lang + "/wholesale"}>{d.nav_wholesale}</Link>
          </nav>
          <div className="home-hero-stat home-hero-stat-start">
            <strong>{products.length}</strong><span>{ur ? "مصنوعات" : "Catalog products"}</span>
          </div>
          <div className="home-hero-stat home-hero-stat-end">
            <strong>{categoryCount}</strong><span>{ur ? "مصنوعات کے زمرے" : "Product categories"}</span>
          </div>
        </div>
      </section>

      <div id="home-selection">

      {newArrivals.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-9 pb-7 md:pt-24 md:pb-10">
          <div className="text-center mb-10">
            <p data-reveal="fade" className="eyebrow justify-center mb-3">{ur ? "تازہ پیسے ہوئے" : "Fresh from the mill"}</p>
            <AnimatedTitle text={d.new_arrivals} lang={lang} className="font-heritage text-3xl md:text-5xl" />
          </div>
          {grid(newArrivals)}
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-7 pb-10 md:pt-10 md:pb-24">
          <div className="text-center mb-10">
            <p data-reveal="fade" className="eyebrow justify-center mb-3">{ur ? "سب سے زیادہ پسندیدہ" : "Kitchen favourites"}</p>
            <AnimatedTitle text={d.best_sellers} lang={lang} className="font-heritage text-3xl md:text-5xl" />
          </div>
          {grid(bestSellers)}
        </section>
      )}

      {bundles.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-6 pb-10 md:pb-24">
          <div className="text-center mb-10">
            <p data-reveal="fade" className="eyebrow justify-center mb-3">{ur ? "ایک ساتھ، زیادہ بچت" : "Better together"}</p>
            <AnimatedTitle text={ur ? "خصوصی بنڈلز" : "Special Bundles"} lang={lang} className="font-heritage text-3xl md:text-5xl" />
          </div>
          <div data-reveal="stagger" className="flex flex-wrap justify-center gap-4 md:gap-5">
            {bundles.map((b) => (
              <div key={b.id} className="w-[calc(50%-0.5rem)] md:w-[calc(33.333%-0.84rem)]">
                <BundleCard bundle={b} lang={lang} />
              </div>
            ))}
          </div>
        </section>
      )}

      </div>

      <section id="home-promise" className="grain relative overflow-hidden bg-cardamom/10 py-10 md:py-24">
        <div className="relative max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <p data-reveal="fade" className="eyebrow justify-center mb-3">{ur ? "ہمارا وعدہ" : "Our promise"}</p>
            <AnimatedTitle text={d.why_title} lang={lang} className="font-heritage text-3xl md:text-5xl" />
          </div>
          <div data-reveal="stagger" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((w, i) => {
              const [title, desc] = ur ? [w.titleUr, w.bodyUr] : [w.titleEn, w.bodyEn];
              return (
                <div
                  key={i}
                  className={i === 0 ? "h-full rounded-xl border border-chili/20 bg-white p-6 sm:col-span-2" : "h-full rounded-xl border border-cinnamon/10 bg-white/75 p-6"}
                >
                  <h3 className="mt-2 font-semibold text-chili mb-1">{title}</h3>
                  <p className="text-sm opacity-80">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="home-reviews" className="bg-cinnamon/5 py-10 md:py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <p data-reveal="fade" className="eyebrow justify-center mb-3">{ur ? "آپ کی زبانی" : "In their words"}</p>
            <AnimatedTitle text={d.testimonials} lang={lang} className="font-heritage text-3xl md:text-5xl" />
          </div>
          <div data-reveal="stagger" className="grid md:grid-cols-3 gap-6">
            {testimonials.map((tm, i) => {
              const [name, city, text] = ur ? [tm.titleUr, tm.extraUr ?? "", tm.bodyUr] : [tm.titleEn, tm.extraEn ?? "", tm.bodyEn];
              return (
                <figure key={i} className="relative h-full rounded-2xl bg-white/80 p-6 pt-10 shadow-[0_18px_40px_-28px_rgba(74,44,29,0.6)]">
                  <span aria-hidden="true" className="absolute top-2 start-5 font-heritage text-6xl leading-none text-turmeric/60">&ldquo;</span>
                  <blockquote className="text-sm italic opacity-90">{text}</blockquote>
                  <figcaption className="text-sm font-semibold mt-4 text-chili">{name} — {city}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      {questions.length > 0 && (
        <section id="shopping-questions" aria-labelledby="shopping-questions-title" className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-[1fr_1.6fr] md:gap-12 md:px-6 md:py-16">
          <div>
            <h2 id="shopping-questions-title" className="font-heritage text-3xl font-semibold">{ur ? "خریداری سے پہلے" : "Before you order"}</h2>
            <Link href={"/" + lang + "/faq"} className="group mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-chili/30 px-4 py-2 text-sm font-semibold text-chili hover:bg-chili/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-chili">
              {ur ? "تمام سوالات دیکھیں" : "View all questions"}
              <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1 motion-safe:rtl:group-hover:-translate-x-1 motion-safe:rtl:group-focus-visible:-translate-x-1">{ur ? "←" : "→"}</span>
            </Link>
          </div>
          <ShoppingQuestions entries={questions} />
        </section>
      )}

      <section id="home-finish" data-no-depth className="px-4 py-14 md:px-6 md:py-20">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-xl border border-chili/15 storefront-showcase text-cinnamon md:grid-cols-2">
          <Link
            href={finalHref}
            aria-label={finalName || shopLabel}
            className="flex min-h-48 items-center justify-center p-6 md:min-h-72"
          >
            <Image
              src="/images/logo.jpg"
              alt={site.siteName}
              width={512}
              height={512}
              sizes="(max-width: 767px) 44vw, 224px"
              className="h-auto w-[44vw] max-w-56 rounded-full"
            />
          </Link>
          <div className="flex flex-col items-start justify-center px-6 py-9 md:p-12">
            <h2 className="font-heritage text-3xl leading-snug md:text-5xl">
              {ur ? "آج کے کھانے کے لیے مصالحہ چنیں" : "Find a spice for tonight"}
            </h2>
            {finalProduct && <Link className="mt-4 text-base underline decoration-chili/60 underline-offset-4" href={finalHref}>{finalName}</Link>}
            <Link href={"/" + lang + "/shop"} className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-chili px-5 py-3 font-semibold text-white hover:bg-cinnamon">{shopLabel}</Link>
            {site.whatsappUrl && <div className="mt-7 border-t border-chili/20 pt-4 text-sm">
              <p>{d.newsletter_title}</p>
              <a className="mt-2 inline-block underline underline-offset-4" href={site.whatsappUrl}>{d.order_whatsapp}</a>
            </div>}
          </div>
        </div>
      </section>
    </main>
  );
}
