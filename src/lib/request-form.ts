import { boundedBody } from "@/lib/request-body";

export const PUBLIC_FORM_MAX_BYTES = 64 * 1024;

export async function readBoundedForm(req: Request, maxBytes: number) {
  const contentType = req.headers.get("content-type") ?? "";
  const mime = contentType.split(";", 1)[0].trim().toLowerCase();
  if (mime !== "application/x-www-form-urlencoded" && mime !== "multipart/form-data") return null;

  const body = boundedBody(req, maxBytes);
  if (!body) return null;
  return new Response(body, { headers: { "content-type": contentType } }).formData().catch(() => null);
}
