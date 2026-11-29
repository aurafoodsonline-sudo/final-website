import { SignJWT, jwtVerify } from "jose";
import { createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";

// Set SESSION_SECRET in production (any long random string).
// Without SESSION_SECRET a random secret is used, so nobody can forge a login cookie; admins
// just need to log in again after each restart.
const fallbackSecret = randomBytes(32).toString("hex");
if (!process.env.SESSION_SECRET && process.env.NODE_ENV === "production") {
  console.warn("[auth] SESSION_SECRET is not set — using a temporary secret. Set it in Coolify so logins survive restarts.");
}
const secret = new TextEncoder().encode(process.env.SESSION_SECRET || fallbackSecret);
const COOKIE = "aura_admin_session";
const SESSION_HOURS = 12;
const AUDIENCE = "aura-admin";
type SessionUser = Pick<typeof adminUsers.$inferSelect, "id" | "username" | "passwordHash">;

function passwordVersion(passwordHash: string) {
  return createHmac("sha256", secret).update(`admin-session:${passwordHash}`).digest("base64url");
}

export async function createSession(user: SessionUser, secure = process.env.NODE_ENV === "production") {
  const token = await new SignJWT({ version: passwordVersion(user.passwordHash) })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(AUDIENCE)
    .setSubject(String(user.id))
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secret);
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
    secure,
  });
}

export async function getSession() {
  const c = await cookies();
  const token = c.get(COOKIE)?.value;
  if (!token) return null;
  const verified = await jwtVerify(token, secret, {
    algorithms: ["HS256"],
    audience: AUDIENCE,
    requiredClaims: ["sub", "exp"],
  }).catch(() => null);
  const adminId = Number(verified?.payload.sub);
  if (!verified || !Number.isSafeInteger(adminId) || adminId < 1) return null;

  const [user] = await db
    .select({ username: adminUsers.username, passwordHash: adminUsers.passwordHash })
    .from(adminUsers)
    .where(eq(adminUsers.id, adminId));
  if (!user || verified.payload.version !== passwordVersion(user.passwordHash)) return null;
  return { adminId, username: user.username };
}

// Used by every admin server action so nothing can be changed without being logged in.
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function destroySession() {
  const c = await cookies();
  c.delete(COOKIE);
}
