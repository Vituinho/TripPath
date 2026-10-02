export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const source = new URL(origin),
      target = new URL(request.url);
    // Next.js may normalize its internal URL to the bind address (0.0.0.0).
    // The Host header preserves the public host used by the browser.
    const host = request.headers.get("host") ?? target.host;
    const protocol = request.headers.get("x-forwarded-proto")
      ? `${request.headers.get("x-forwarded-proto")}:`
      : target.protocol;
    return source.host === host && source.protocol === protocol;
  } catch {
    return false;
  }
}
