import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders, products, bundles } from "@/db/schema";
import { getDeliveryRates } from "@/lib/data";
import { createOrder } from "@/lib/orders";
import { setOrderConfirmation } from "@/lib/order-confirmation";
import { readBoundedJson } from "@/lib/request-json";
import { normalizeWhatsAppPhone, sendWhatsAppAdminAlert, sendWhatsAppOrderConfirmation } from "@/lib/whatsapp";
import { parseGrammageOptions } from "@/lib/grammage";
import { deliveryChargeFor, WHOLESALE_VARIANT } from "@/lib/pricing";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

type PricedItem = { productId: number | null; bundleId: number | null; name: string; price: number; qty: number };

const checkoutInput = z.object({
  customerName: z.string().trim().min(1).max(160),
  customerAddress: z.string().trim().min(1).max(600),
  city: z.string().trim().min(1).max(160),
  customerEmail: z.string().trim().max(254).toLowerCase().nullish(),
  customerPhone: z.string().max(60),
  paymentMethod: z.string().max(20).default("cod"),
  lang: z.enum(["en", "ur"]).default("en"),
  items: z.array(z.object({
    productId: z.number().int().positive().max(2_147_483_647),
    qty: z.number().int().min(1).max(99),
    type: z.enum(["product", "bundle"]).default("product"),
    variant: z.string().max(180).optional(),
  })).min(1).max(250),
});

export async function POST(req: NextRequest) {
  const input = checkoutInput.safeParse(await readBoundedJson(req, 96 * 1024));
  if (!input.success) {
    if (input.error.issues.some(({ path }) => path[0] === "items" && path.length > 1)) {
      return NextResponse.json({ error: "Your cart has an invalid item. Please refresh the cart and try again." }, { status: 400 });
    }
    return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
  }
  const { customerName, customerAddress, city, customerEmail, customerPhone, paymentMethod, lang, items } = input.data;
  const normalizedPhone = normalizeWhatsAppPhone(customerPhone);
  if (normalizedPhone.length < 10 || normalizedPhone.length > 15) {
    return NextResponse.json({ error: "Please enter a valid phone number, e.g. 0300 1234567." }, { status: 400 });
  }
  if (paymentMethod !== "cod") {
    return NextResponse.json({ error: "Please select a supported payment method." }, { status: 400 });
  }

  // Prices always come from the database — never from the browser.
  const productIds = [...new Set(items.filter((item) => item.type === "product").map((item) => item.productId))];
  const bundleIds = [...new Set(items.filter((item) => item.type === "bundle").map((item) => item.productId))];
  const [productRows, bundleRows, rates] = await Promise.all([
    productIds.length ? db.select().from(products).where(inArray(products.id, productIds)) : [],
    bundleIds.length ? db.select().from(bundles).where(inArray(bundles.id, bundleIds)) : [],
    getDeliveryRates(),
  ]);
  const catalogProducts = new Map(productRows.map((product) => [product.id, product]));
  const catalogBundles = new Map(bundleRows.map((bundle) => [bundle.id, bundle]));
  const priced: PricedItem[] = [];
  for (const { productId: id, qty, type, variant } of items) {
    if (type === "bundle") {
      const b = catalogBundles.get(id);
      if (!b || b.isHidden) return NextResponse.json({ error: "A bundle in your cart is no longer available. Please remove it and try again." }, { status: 400 });
      if (b.websiteStockStatus === "out_of_stock") return NextResponse.json({ error: `${b.nameEn} is currently out of stock.` }, { status: 400 });
      priced.push({ productId: null, bundleId: b.id, name: b.nameEn, price: b.price, qty });
      continue;
    }

    const p = catalogProducts.get(id);
    if (!p || p.isHidden) return NextResponse.json({ error: "A product in your cart is no longer available. Please remove it and try again." }, { status: 400 });
    if (p.websiteStockStatus === "out_of_stock") return NextResponse.json({ error: `${p.nameEn} is currently out of stock.` }, { status: 400 });

    if (variant === WHOLESALE_VARIANT) {
      if (!p.wholesaleEligible || !p.wholesalePrice) return NextResponse.json({ error: `${p.nameEn} is not available for wholesale.` }, { status: 400 });
      priced.push({ productId: p.id, bundleId: null, name: `${p.nameEn} (${WHOLESALE_VARIANT})`, price: p.wholesalePrice, qty });
      continue;
    }
    const options = parseGrammageOptions(p.grammageOptions, p.weightLabel, p.price);
    const option = options.find((o) => o.label === variant) ?? options[0];
    priced.push({ productId: p.id, bundleId: null, name: `${p.nameEn} (${option.label})`, price: option.price, qty });
  }

  const subtotal = priced.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryCharges = deliveryChargeFor(subtotal, rates);
  const total = subtotal + deliveryCharges;
  const createdAt = new Date().toISOString();

  const order = await createOrder({
    source: "website", customerName, customerPhone: normalizedPhone, customerEmail: customerEmail || null, customerAddress, city,
    subtotal, deliveryCharges, total, paymentMethod,
    paymentStatus: "pending", orderStatus: "pending",
    whatsappConfirmationStatus: "not_sent", createdAt,
  }, priced.map((item) => ({
    productId: item.productId, bundleId: item.bundleId, productNameSnapshot: item.name, quantity: item.qty, unitPrice: item.price,
  })));
  const { orderNumber } = order;

  const itemsText = priced.map((i) => `${i.name} x${i.qty}`).join("\n");
  const [customerNotification, adminAlert] = await Promise.allSettled([
    sendWhatsAppOrderConfirmation({ orderNumber, customerName, customerPhone: normalizedPhone }),
    sendWhatsAppAdminAlert({ orderNumber, customerName, customerPhone: normalizedPhone, total, itemsText }),
  ]);
  const wa = customerNotification.status === "fulfilled" ? customerNotification.value : { status: "no_response", reason: "notification_error" };
  try {
    await db.update(orders).set({
      whatsappConfirmationStatus: wa.status,
      whatsappSentAt: wa.status === "sent" ? createdAt : null,
      notes: wa.status === "sent" ? undefined : `WhatsApp: ${"reason" in wa && wa.reason ? wa.reason : "automation is turned off"}`,
    }).where(eq(orders.id, order.id));
  } catch {
    console.error("[checkout] Could not save the WhatsApp delivery status for order", orderNumber);
  }

  const response = NextResponse.json({
    orderNumber,
    customerPhone: normalizedPhone,
    total,
    whatsappStatus: wa.status,
    adminWhatsAppStatus: adminAlert.status === "fulfilled" ? adminAlert.value.status : "no_response",
  }, { headers: { "Cache-Control": "no-store" } });
  try {
    await setOrderConfirmation(response, lang, { ref: orderNumber, phone: normalizedPhone, wa: wa.status, total });
  } catch {
    console.error("[checkout] Could not create a confirmation receipt for order", orderNumber);
  }
  return response;
}
