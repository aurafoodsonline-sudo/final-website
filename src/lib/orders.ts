import { randomInt } from "node:crypto";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { and, eq } from "drizzle-orm";

type NewOrder = Omit<typeof orders.$inferInsert, "id" | "orderNumber">;
type NewOrderItem = Omit<typeof orderItems.$inferInsert, "id" | "orderId">;

export async function createOrder(details: NewOrder, items: NewOrderItem[]) {
  return db.transaction(async (tx) => {
    for (let attempt = 0; attempt < 20; attempt++) {
      const orderNumber = `AF-${randomInt(100000, 1000000)}`;
      const [order] = await tx.insert(orders).values({ ...details, orderNumber })
        .onConflictDoNothing({ target: orders.orderNumber })
        .returning({ id: orders.id, orderNumber: orders.orderNumber });
      if (!order) continue;
      await tx.insert(orderItems).values(items.map((item) => ({ ...item, orderId: order.id })));
      return order;
    }
    throw new Error("Unable to reserve a unique order number.");
  });
}

export async function findOrderByReferenceAndPhone(orderNumber: string, phone: string) {
  const [order] = await db.select({
    orderNumber: orders.orderNumber, orderStatus: orders.orderStatus, paymentStatus: orders.paymentStatus,
    whatsappConfirmationStatus: orders.whatsappConfirmationStatus, total: orders.total, createdAt: orders.createdAt,
  }).from(orders).where(and(eq(orders.orderNumber, orderNumber), eq(orders.customerPhone, phone))).limit(1);
  return order;
}
