import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviews, orders, orderItems } from "@/db/schema";
import { asc, eq, and, sql } from "drizzle-orm";
import { getPublicOrigin, getRefererPath } from "@/lib/request-origin";
import { PUBLIC_FORM_MAX_BYTES, readBoundedForm } from "@/lib/request-form";

export async function POST(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const back = getRefererPath(req, "/en/shop");
  const redirectWith = (status: string) => NextResponse.redirect(new URL(`${back}?review=${status}#reviews`, origin), 303);

  const fd = await readBoundedForm(req, PUBLIC_FORM_MAX_BYTES);
  if (!fd) return redirectWith("missing");
  const productId = Number(fd.get("productId"));
  const customerName = String(fd.get("customerName") ?? "").trim();
  const customerEmail = String(fd.get("customerEmail") ?? "").trim().toLowerCase();
  const rating = Math.min(5, Math.max(1, Math.round(Number(fd.get("rating")) || 5)));
  const bodyText = String(fd.get("body") ?? "").trim();

  if (!Number.isInteger(productId) || productId < 1 || productId > 2_147_483_647 ||
      !customerName || customerName.length > 160 || !customerEmail || customerEmail.length > 254 ||
      !bodyText || bodyText.length > 5000) return redirectWith("missing");

  // Verified Purchase gate: Email -> Order -> Product.
  const [order] = await db.select({ id: orders.id }).from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(and(sql`lower(${orders.customerEmail}) = ${customerEmail}`, eq(orderItems.productId, productId)))
    .orderBy(asc(orders.id))
    .limit(1);
  if (!order) return redirectWith("unverified");

  await db.insert(reviews).values({
    productId, customerName, customerEmail, rating, body: bodyText,
    verifiedOrderId: order.id, status: "pending", createdAt: new Date().toISOString(),
  });
  return redirectWith("thanks");
}
