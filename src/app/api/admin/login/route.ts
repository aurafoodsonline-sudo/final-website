import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";
import { getPublicOrigin, isSameOriginPost } from "@/lib/request-origin";
import { readBoundedForm } from "@/lib/request-form";

const MAX_FORM_BYTES = 16 * 1024;
const ATTEMPT_WINDOW_MS = 5 * 60_000;
const MAX_ATTEMPTS = 10;
class LoginAttempts {
  private readonly entries = new Map<number, { count: number; expires: number }>();

  reserve(adminId: number) {
    const now = Date.now();
    let entry = this.entries.get(adminId);
    if (!entry || entry.expires <= now) {
      if (this.entries.size >= 512) {
        for (const [id, attempt] of this.entries) {
          if (attempt.expires <= now) this.entries.delete(id);
        }
        if (this.entries.size >= 512) return ATTEMPT_WINDOW_MS / 1000;
      }
      entry = { count: 0, expires: now + ATTEMPT_WINDOW_MS };
      this.entries.set(adminId, entry);
    }
    if (entry.count >= MAX_ATTEMPTS) return Math.ceil((entry.expires - now) / 1000);
    entry.count++;
    return 0;
  }

  reset(adminId: number) {
    this.entries.delete(adminId);
  }
}

const loginAttempts = new LoginAttempts();

export async function POST(req: NextRequest) {
  if (!isSameOriginPost(req)) return new NextResponse(null, { status: 403 });
  const origin = getPublicOrigin(req);
  const invalid = () => NextResponse.redirect(new URL("/admin/login?error=1", origin), 303);
  const fd = await readBoundedForm(req, MAX_FORM_BYTES);
  const username = fd?.get("username");
  const password = fd?.get("password");
  if (typeof username !== "string" || !username.trim() || username.length > 128 ||
      typeof password !== "string" || !password || password.length > 2048) return invalid();

  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.username, username.trim()));
  if (!user) return invalid();
  const retryAfter = loginAttempts.reserve(user.id);
  if (retryAfter) {
    return NextResponse.json({ error: "Too many login attempts. Please try again in a few minutes." }, {
      status: 429, headers: { "Retry-After": String(retryAfter) },
    });
  }
  if (!(await bcrypt.compare(password, user.passwordHash))) return invalid();
  loginAttempts.reset(user.id);
  await createSession(user, process.env.NODE_ENV === "production" || origin.startsWith("https://"));
  return NextResponse.redirect(new URL("/admin", origin), 303);
}
