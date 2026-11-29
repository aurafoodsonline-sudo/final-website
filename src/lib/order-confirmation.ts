import { createHash, randomBytes } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { Lang } from "@/lib/constants";

const COOKIE = "aura_order_confirmation";
const AUDIENCE = "aura-order-confirmation";
const MAX_AGE = 30 * 60;
const fallback = globalThis as typeof globalThis & { auraReceiptKey?: Uint8Array };
const secret = process.env.SESSION_SECRET;
const key = secret
  ? createHash("sha256").update(`${AUDIENCE}:${secret}`).digest()
  : (fallback.auraReceiptKey ??= randomBytes(32));

type OrderConfirmation = { ref: string; phone: string; wa: string; total: number };

export async function setOrderConfirmation(response: NextResponse, lang: Lang, receipt: OrderConfirmation) {
  const token = await new EncryptJWT(receipt)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setAudience(AUDIENCE)
    .setExpirationTime(Math.floor(Date.now() / 1000) + MAX_AGE)
    .encrypt(key);
  response.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/${lang}/order-confirmed`,
    maxAge: MAX_AGE,
  });
}

export async function getOrderConfirmation(ref: string) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtDecrypt(token, key, {
      audience: AUDIENCE,
      keyManagementAlgorithms: ["dir"],
      contentEncryptionAlgorithms: ["A256GCM"],
    });
    return payload.ref === ref && typeof payload.phone === "string" &&
      typeof payload.wa === "string" && typeof payload.total === "number"
      ? { phone: payload.phone, wa: payload.wa, total: payload.total }
      : null;
  } catch {
    return null;
  }
}
