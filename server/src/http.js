export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express 4 does not catch rejected promises on its own.
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  const message =
    err instanceof HttpError ? err.message
    : status === 413 ? 'That photo is too large. Choose a smaller one.'
    : status === 400 ? 'That request could not be read.'
    : 'Something broke on our side. Try again in a minute.';
  res.status(status).json({ error: message });
}
