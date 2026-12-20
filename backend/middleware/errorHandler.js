import { ApiError } from '../utils/http.js';

export function notFound(req, res) {
  res.status(404).json({ ok: false, error: { message: 'Route not found.' } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      ok: false,
      error: { message: err.message, fields: err.fields },
    });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: { message: 'Request body must be valid JSON.' } });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: { message: 'Request body is too large.' } });
  }
  console.error('[error]', err);
  return res.status(500).json({
    ok: false,
    error: { message: 'Something went wrong on the server. Please try again in a moment.' },
  });
}
