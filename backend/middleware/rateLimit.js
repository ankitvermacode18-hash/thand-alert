/**
 * Lightweight in-memory rate limiter for state-changing requests.
 * Suitable for a single-instance pilot deployment; use API Gateway usage
 * plans / AWS WAF rate rules in production.
 */
export function rateLimit({ windowMs = 10 * 60 * 1000, max = 80 } = {}) {
  const hits = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs).unref?.();

  return function limiter(req, res, next) {
    if (req.method !== 'POST' && req.method !== 'PATCH') return next();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        ok: false,
        error: { message: 'Too many requests. Please wait a few minutes and try again.' },
      });
    }
    return next();
  };
}
