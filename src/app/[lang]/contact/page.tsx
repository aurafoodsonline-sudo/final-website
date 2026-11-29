import StorefrontBreadcrumbs from "@/components/StorefrontBreadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { getT, getSiteInfo } from "@/lib/site";
import { Lang } from "@/lib/constants";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang === "ur" ? "ur" : "en";
  return pageMetadata(lang, "/contact", lang === "ur"
    ? { title: "آورا فوڈز سے رابطہ کریں", description: "مصنوعات، آرڈر یا ڈیلیوری کے بارے میں آورا فوڈز سے رابطہ کریں۔" }
    : { title: "Contact Aura Foods", description: "Find Aura Foods contact information and ask about products or orders." });
}

export default async function ContactPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ sent?: string; error?: string }> }) {
  const { lang: rawLang } = await params;
  const { sent, error } = await searchParams;
  const lang = (rawLang === "ur" ? "ur" : "en") as Lang;
  const d = await getT(lang);
  const site = await getSiteInfo();
  return (
    <main className="max-w-5xl mx-auto px-4 py-14 grid md:grid-cols-2 gap-10">
      <StorefrontBreadcrumbs lang={lang} trail={[{ name: d.nav_contact, path: "/contact" }]} />
      <div>
        <p data-reveal="fade" className="text-xs uppercase tracking-wide text-chili mb-2">{d.contact_title}</p>
        <h1 data-reveal="up" className="font-heritage text-3xl md:text-4xl mb-3">{d.contact_sub}</h1>
        <p className="opacity-80 mb-6">{d.contact_lead}</p>
        <h2 className="font-semibold mb-2">{d.reach_out}</h2>
        <p className="text-sm opacity-70 mb-4">{d.contact_note}</p>
        <ul className="text-sm space-y-2">
          <li>{d.phone}: <span dir="ltr">{site.phone}</span></li>
          <li>{d.email}: {site.email}</li>
          <li>{d.address}: {site.address}</li>
        </ul>
        <a href={site.whatsappUrl} className="inline-block mt-5 bg-cardamom text-white px-5 py-2 rounded-full">{d.chat_whatsapp}</a>
      </div>
      <form data-reveal="zoom" action="/api/contact" method="post" className="grid gap-3 self-start bg-white/70 rounded-2xl p-6 shadow-[0_24px_50px_-35px_rgba(74,44,29,0.6)]">
        {sent ? <p role="status" className="rounded-lg bg-cardamom/15 text-cardamom px-3 py-2 text-sm">{lang === "ur" ? "شکریہ! آپ کا پیغام موصول ہو گیا ہے۔ ہم عام طور پر 24 گھنٹوں میں جواب دیتے ہیں۔" : "Thank you! Your message has been received. We usually reply within 24 hours."}</p> : null}
        {error ? <p role="alert" className="rounded-lg bg-chili/10 text-chili px-3 py-2 text-sm">{lang === "ur" ? "براہ کرم اپنا نام اور پیغام لکھیں۔" : "Please fill in your name and message."}</p> : null}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <input name="name" placeholder={d.full_name} required className="border rounded-lg px-3 py-2" />
        <input name="email" type="email" placeholder={d.email} required className="border rounded-lg px-3 py-2" />
        <input name="phone" placeholder={d.phone} className="border rounded-lg px-3 py-2" />
        <textarea name="message" placeholder={d.message} required className="border rounded-lg px-3 py-2" rows={4} />
        <button className="bg-chili text-white px-5 py-2 rounded-full w-fit">{d.send_message}</button>
      </form>
    </main>
  );
}
