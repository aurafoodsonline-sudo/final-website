import { NextRequest, NextResponse } from "next/server";
import { findOrderByReferenceAndPhone } from "@/lib/orders";
import { normalizeWhatsAppPhone } from "@/lib/whatsapp";
import { readBoundedJson } from "@/lib/request-json";
import { z } from "zod";

const trackingInput = z.object({
  orderNumber: z.string().trim().min(1).max(80),
  phone: z.string().max(60).transform(normalizeWhatsAppPhone).refine((phone) => phone.length > 0),
});
const headers = { "Cache-Control": "private, no-store" };

async function findOrder(raw: unknown) {
  const input = trackingInput.safeParse(raw);
  if (!input.success) return NextResponse.json({ error: "No matching order found." }, { status: 404, headers });

  const { orderNumber, phone } = input.data;
  const order = await findOrderByReferenceAndPhone(orderNumber, phone);
  return order
    ? NextResponse.json(order, { headers })
    : NextResponse.json({ error: "No matching order found." }, { status: 404, headers });
}

export async function POST(req: NextRequest) {
  return findOrder(await readBoundedJson(req, 2048));
}

// Compatibility for clients already serving the previous tracking form.
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  return findOrder({
    orderNumber: searchParams.get("orderNumber"),
    phone: searchParams.get("phone"),
  });
}
