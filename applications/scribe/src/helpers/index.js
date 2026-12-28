export function maskName(name) {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return 'Anonymous';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

export function maskEmail(email) {
  const str = String(email ?? '').trim();
  const at = str.indexOf('@');
  if (at <= 0) return '***';
  const local = str.slice(0, at);
  const domain = str.slice(at + 1);
  return `${local[0]}***@${domain}`;
}

export function slugify(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function toIsoUtc(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString();
}

export function calculateNights(checkIn, checkOut) {
  const start = Date.parse(`${checkIn}T00:00:00.000Z`);
  const end = Date.parse(`${checkOut}T00:00:00.000Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 86_400_000);
}
