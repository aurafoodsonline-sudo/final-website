import { NextRequest, NextResponse } from "next/server";

const LANGS = ["en", "ur"];
const PASSTHROUGH = ["admin", "api", "_next", "images", "uploads"];

// Keeps every storefront URL under /en or /ur so mistyped links (e.g. /shop) still work
// instead of showing a broken page.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/favicon.ico") {
    return NextResponse.rewrite(new URL("/images/favicon.jpg", req.url));
  }
  if (pathname.includes(".")) return NextResponse.next();

  const normalized = pathname.replace(/\/+$/, "") || "/";
  const first = normalized.split("/")[1];
  const destination = normalized === "/" ? "/en"
    : LANGS.includes(first) || PASSTHROUGH.includes(first) ? normalized
    : "/en" + normalized;
  if (destination === pathname) return NextResponse.next();

  // Apply locale defaults and trailing-slash normalization in one hop.
  const url = req.nextUrl.clone();
  url.pathname = destination;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
