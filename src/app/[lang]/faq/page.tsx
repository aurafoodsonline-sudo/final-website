import StorefrontBreadcrumbs from "@/components/StorefrontBreadcrumbs";
import { pageMetadata, structuredData } from "@/lib/seo";
import { getT, getShoppingQuestions, getSiteInfo } from "@/lib/site";
import type { Lang } from "@/lib/constants";
import ShoppingQuestions from "@/components/ShoppingQuestions";

// Rendered on each visit so the delivery answer always matches Admin → Settings.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang === "ur" ? "ur" : "en";
  return pageMetadata(lang, "/faq", lang === "ur"
    ? { title: "اکثر پوچھے گئے سوالات", description: "آرڈر، ڈیلیوری اور مصنوعات کے بارے میں عام سوالات کے جواب دیکھیں۔" }
    : { title: "Frequently Asked Questions", description: "Find answers about Aura Foods orders, delivery and products." });
}

export default async function FaqPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: rawLang } = await params;
  const lang = (rawLang === "ur" ? "ur" : "en") as Lang;
  const d = await getT(lang);
  const faqs = await getShoppingQuestions(lang, (await getSiteInfo()).delivery);
  const mainEntity = faqs.filter(({ question, answer }) => question.trim() && answer.trim()).map(({ question, answer }) => ({
    "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
  }));
  return (
    <main className="max-w-3xl mx-auto px-4 py-14">
      <StorefrontBreadcrumbs lang={lang} trail={[{ name: d.nav_faq, path: "/faq" }]} />
      {mainEntity.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData({
        "@context": "https://schema.org", "@type": "FAQPage", mainEntity,
      }) }} />}
      <p data-reveal="fade" className="text-xs uppercase tracking-wide text-chili mb-2 text-center">{d.faq_badge}</p>
      <h1 data-reveal="up" className="font-heritage text-3xl md:text-4xl mb-2 text-center">{d.faq_title}</h1>
      <p data-reveal="fade" className="opacity-70 text-center mb-10">{d.faq_sub}</p>
      <ShoppingQuestions entries={faqs} />
    </main>
  );
}
