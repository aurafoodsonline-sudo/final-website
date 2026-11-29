import { getT } from "@/lib/site";
import type { Lang } from "@/lib/constants";
import { getDeliveryRates } from "@/lib/data";
import CartView from "@/components/CartView";

export const metadata = { robots: { index: false, follow: true } };

export default async function CartPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: rawLang } = await params;
  const lang = (rawLang === "ur" ? "ur" : "en") as Lang;
  const [d, rates] = await Promise.all([getT(lang), getDeliveryRates()]);
  return (
    <main className="max-w-2xl mx-auto px-4 py-14">
      <h1 className="font-heritage text-3xl mb-8 text-center">{d.cart_title}</h1>
      <CartView lang={lang} rates={rates} />
    </main>
  );
}
