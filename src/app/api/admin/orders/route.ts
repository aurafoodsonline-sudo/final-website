import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";
import { getSession } from "@/lib/auth";
import { isSameOriginPost } from "@/lib/request-origin";
import { readBoundedJson } from "@/lib/request-json";
import { normalizeWhatsAppPhone } from "@/lib/whatsapp";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const SOURCES = ["website", "facebook", "instagram", "tiktok", "whatsapp", "offline", "phone", "other"];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];
const money = z.number().finite().nonnegative();
const manualOrderInput = z.object({
  customerName: z.string().trim().max(160).default(""),
  customerPhone: z.string().max(60).default(""),
  customerAddress: z.string().trim().max(600).default(""),
  city: z.string().trim().max(160).nullish(),
  source: z.string().max(30).default("other"),
  paymentStatus: z.string().max(30).default("pending"),
  discount: money.default(0),
  notes: z.string().trim().max(5000).nullish(),
  items: z.array(z.object({
    productId: z.number().int().positive().max(2_147_483_647).nullish(),
    type: z.enum(["product", "bundle"]).default("product"),
    name: z.string().trim().min(1).max(300),
    price: money,
    qty: z.number().int().min(1).max(2_147_483_647),
    deliveryCharge: money.default(0),
  })).min(1).max(250),
});

export async function POST(req: NextRequest) {
  if (!isSameOriginPost(req)) return new NextResponse(null, { status: 403 });
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Your login has expired. Please log in again." }, { status: 401 });

  const input = manualOrderInput.safeParse(await readBoundedJson(req, 256 * 1024));
  if (!input.success) {
    if (input.error.issues.some(({ path }) => path[0] === "items")) {
      return NextResponse.json({ error: "Each item needs a spice name, a valid price, a quantity of 1 or more, and a valid delivery charge." }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const body = input.data;
  const { customerName, customerAddress, discount, items } = body;
  const customerPhone = normalizeWhatsAppPhone(body.customerPhone);
  const city = body.city || null;
  const source = SOURCES.includes(body.source) ? body.source : "other";
  const paymentStatus = PAYMENT_STATUSES.includes(body.paymentStatus) ? body.paymentStatus : "pending";
  const notes = body.notes || null;

  if (!customerName || !customerPhone || !customerAddress) {
    return NextResponse.json({ error: "Customer name, phone and address are required." }, { status: 400 });
  }
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryCharges = items.reduce((sum, item) => sum + item.deliveryCharge, 0);
  if (discount > subtotal) return NextResponse.json({ error: "Discount cannot be more than the subtotal." }, { status: 400 });
  const total = subtotal - discount + deliveryCharges;
  if (!Number.isFinite(total)) return NextResponse.json({ error: "The order total is too large." }, { status: 400 });
  const createdAt = new Date().toISOString();

  const order = await createOrder({
    source, customerName, customerPhone, customerAddress, city,
    subtotal, discount, deliveryCharges, total,
    paymentMethod: "manual", paymentStatus, orderStatus: "confirmed",
    paymentDate: paymentStatus === "paid" ? createdAt : null,
    whatsappConfirmationStatus: "not_sent", notes, enteredByAdminId: Number(session.adminId) || null, createdAt,
  }, items.map((item) => ({
    productId: item.type === "bundle" ? null : item.productId,
    bundleId: item.type === "bundle" ? item.productId : null,
    productNameSnapshot: item.name, quantity: item.qty, unitPrice: item.price, deliveryCharge: item.deliveryCharge,
  })));
  revalidatePath("/admin", "layout");
  return NextResponse.json(order);
}
