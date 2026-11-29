import type { NextRequest } from "next/server";
import { SITE_URL } from "@/lib/constants";

const officialHost = new URL(SITE_URL).host;
const officialHosts = new Set([officialHost, officialHost.replace(/^www\./, "")]);
const loopbackHost = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?$/i;

export function getPublicOrigin(req: NextRequest) {
  const host = req.headers.get("host")?.toLowerCase();
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",").pop()?.trim().toLowerCase();
  for (const candidate of [host, forwardedHost]) {
    if (candidate && officialHosts.has(candidate)) return `https://${candidate}`;
  }
  if (process.env.NODE_ENV !== "production" && loopbackHost.test(req.nextUrl.host)) {
    return req.nextUrl.origin;
  }
  return SITE_URL;
}

// Modern browsers provide Origin and/or Fetch Metadata on POST. Non-browser clients
// without either header must still satisfy the endpoint's authentication requirements.
export function isSameOriginPost(req: NextRequest) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = req.headers.get("origin");
  return origin === null || origin === getPublicOrigin(req);
}

export function getRefererPath(req: NextRequest, fallback = "/en") {
  const referer = req.headers.get("referer");
  if (!referer) return fallback;
  try {
    const url = new URL(referer);
    return url.origin === getPublicOrigin(req) && /^\/(en|ur)(\/|$)/.test(url.pathname)
      ? url.pathname
      : fallback;
  } catch {
    return fallback;
  }
}
