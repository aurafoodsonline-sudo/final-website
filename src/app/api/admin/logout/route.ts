import { NextRequest, NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";
import { getPublicOrigin, isSameOriginPost } from "@/lib/request-origin";

export async function POST(req: NextRequest) {
  if (!isSameOriginPost(req)) return new NextResponse(null, { status: 403 });
  await destroySession();
  return NextResponse.redirect(new URL("/admin/login", getPublicOrigin(req)), 303);
}
