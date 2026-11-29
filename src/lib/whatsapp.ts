import { getSetting } from "./data";

export function normalizeWhatsAppPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("92")) return digits;
  if (digits.startsWith("0")) return `92${digits.slice(1)}`;
  return digits;
}

async function sendCloudMessage(to: string, payload: Record<string, unknown>) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return { status: "not_sent" as const, reason: "missing_credentials" };

  try {
    const response = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to: normalizeWhatsAppPhone(to), ...payload }),
      signal: AbortSignal.timeout(5000),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const apiError = body?.error;
      console.error("[WhatsApp Cloud API error]", response.status, apiError?.code ?? "", apiError?.error_subcode ?? "");
      const reason = [
        apiError?.message,
        apiError?.error_user_msg,
        apiError?.code ? `code ${apiError.code}` : null,
        apiError?.error_subcode ? `subcode ${apiError.error_subcode}` : null,
        apiError?.error_data?.details,
      ].filter(Boolean).join(" | ") || (body ? JSON.stringify(body) : `HTTP ${response.status}`);
      return { status: "no_response" as const, reason };
    }
    return { status: "sent" as const };
  } catch {
    console.error("[WhatsApp] Request did not complete.");
    return { status: "no_response" as const, reason: "network_error" };
  }
}

// Send the approved order template when WhatsApp automation and credentials are available.
export async function sendWhatsAppOrderConfirmation(order: {
  orderNumber: string; customerName: string; customerPhone: string;
}) {
  const enabled = (await getSetting("whatsapp_automation_enabled", "true")) === "true";
  if (!enabled) return { status: "not_sent" as const };

  const templateName = process.env.WHATSAPP_TEMPLATE_NAME;
  if (!process.env.WHATSAPP_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
    return { status: "not_sent" as const, reason: "not configured yet (no WhatsApp credentials)" };
  }
  if (!templateName) {
    console.error("[WhatsApp config error] WHATSAPP_TEMPLATE_NAME is required for automatic order messages. Create and approve a Meta template first.");
    return { status: "not_sent" as const, reason: "missing_approved_template" };
  }

  const payload = {
    type: "template",
    template: {
      name: templateName,
      language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? "en_US" },
      components: [{ type: "body", parameters: [
        { type: "text", text: order.customerName },
        { type: "text", text: order.orderNumber },
      ] }],
    },
  };
  return sendCloudMessage(order.customerPhone, payload);
}

export async function sendWhatsAppAdminAlert(order: {
  orderNumber: string; customerName: string; customerPhone: string; total: number; itemsText: string;
}) {
  const adminPhone = process.env.WHATSAPP_ADMIN_PHONE;
  if (!adminPhone) return { status: "not_sent" as const };
  return sendCloudMessage(adminPhone, {
    type: "text",
    text: { body: `New Order #${order.orderNumber}\nCustomer: ${order.customerName}\nPhone: ${order.customerPhone}\nAmount: Rs. ${order.total}\n\n${order.itemsText}` },
  });
}
