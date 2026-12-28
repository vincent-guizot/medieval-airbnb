import crypto from 'node:crypto';

export function requestId(req, res, next) {
  const incoming = req.get('X-Request-Id');
  const safeIncoming =
    typeof incoming === 'string' && /^[A-Za-z0-9._-]{1,64}$/.test(incoming.trim())
      ? incoming.trim()
      : null;

  const id = safeIncoming || `req_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
}
