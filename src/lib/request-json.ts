import { boundedBody } from "@/lib/request-body";

export async function readBoundedJson(req: Request, maxBytes: number): Promise<unknown> {
  const body = boundedBody(req, maxBytes);
  return body ? new Response(body).json().catch(() => null) : null;
}
