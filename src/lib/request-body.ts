export function boundedBody(req: Request, maxBytes: number) {
  if (!req.body || Number(req.headers.get("content-length")) > maxBytes) return null;

  let bytes = 0;
  return req.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      bytes += chunk.byteLength;
      if (bytes > maxBytes) throw new RangeError("Request body is too large.");
      controller.enqueue(chunk);
    },
  }));
}
