export function isSameOriginRequest(req) {
  const expectedOrigin = new URL(req.url).origin;
  const origin = req.headers.get('origin');
  if (origin) return origin === expectedOrigin;
  const referer = req.headers.get('referer');
  if (!referer) return false;
  try { return new URL(referer).origin === expectedOrigin; } catch { return false; }
}
