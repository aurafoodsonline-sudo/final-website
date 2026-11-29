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
    <main className="storefront-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData({
        "@context": "https://schema.org", "@type": "WebSite", "@id": SITE_URL + "/#website",
        name: SITE_NAME, alternateName: ["AuraFoods", "aurafoods.online"], url: SITE_URL + "/", inLanguage: ["en", "ur"], publisher: { "@id": SITE_URL + "/#organization" },
      }) }} />
      <HomeProgress lang={lang} />
      <section id="home-intro" data-no-depth data-no-reveal className="storefront-hero mx-auto grid max-w-6xl items-center gap-5 border border-chili/15 px-4 py-5 md:grid-cols-2 md:gap-14 md:px-10 md:py-12">
        <div className="min-w-0">
          <h1 className="mt-2 break-words font-heritage text-[clamp(2.25rem,10vw,3rem)] font-bold leading-tight text-cinnamon md:text-7xl"><span dir="auto">{site.siteName}</span></h1>
          <p className="mt-2 max-w-lg font-heritage text-xl leading-snug md:mt-4 text-cinnamon md:text-3xl">{d.hero_title}</p>
          <Link href={"/" + lang + "/shop"} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-3 md:mt-6 md:w-auto rounded-lg bg-chili px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-cinnamon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chili group">
            {shopLabel}<span className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1 motion-safe:rtl:group-hover:-translate-x-1 motion-safe:rtl:group-focus-visible:-translate-x-1" aria-hidden="true">{ur ? "←" : "→"}</span>
          </Link>
          <nav aria-label={ur ? "آورا فوڈز کے بارے میں مزید" : "More about Aura Foods"} className="mt-1 flex flex-wrap gap-x-4 text-sm md:mt-5 md:gap-x-5">
            <Link className="inline-flex min-h-11 items-center underline underline-offset-4 md:min-h-0" href={"/" + lang + "/about"}>{d.hero_cta2}</Link>
            <Link className="inline-flex min-h-11 items-center underline underline-offset-4 md:min-h-0" href={"/" + lang + "/faq"}>{d.nav_faq}</Link>
            <Link className="inline-flex min-h-11 items-center underline underline-offset-4 md:min-h-0" href={"/" + lang + "/wholesale"}>{d.nav_wholesale}</Link>
          </nav>
        </div>
        <div
          className="home-scroll-photo relative aspect-[5/4] w-full overflow-hidden rounded-lg border border-chili/20 bg-cinnamon/10 md:aspect-square"
        >
            <picture>
              <source
                type="image/webp"
                srcSet="/images/home-banner-480.webp 480w, /images/home-banner-828.webp 828w, /images/home-banner-922.webp 922w"
                sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1152px) 50vw, 530px"
              />
              <img
                src="/images/home-banner.jpg"
                alt={ur ? "آورا فوڈز کے مصالحے" : "Bowls of spices beside a brass mortar and pestle"}
                width={922}
                height={1152}
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover object-[center_60%]"
              />
            </picture>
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
        <div aria-hidden="true" data-speed="0.35" className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-turmeric/25 blur-3xl" />
        <div aria-hidden="true" data-speed="-0.3" className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-chili/15 blur-3xl" />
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
                  className={i === 0 ? "home-scroll-card h-full rounded-xl border border-chili/20 bg-white p-6 sm:col-span-2" : "home-scroll-card h-full rounded-xl border border-cinnamon/10 bg-white/75 p-6"}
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
              className="home-scroll-logo h-auto w-[44vw] max-w-56 rounded-full"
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
