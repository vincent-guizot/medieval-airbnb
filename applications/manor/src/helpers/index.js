export function formatMoney(amount, currency = 'IDR') {
  const num = Number(amount) || 0;
  const prefix = currency === 'IDR' ? 'Rp ' : `${currency} `;
  return `${prefix}${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(num)}`;
}

export function localDay(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatNiceDate(dateStr, format = 'month') {
  if (!dateStr) return '—';
  const parsed = new Date(`${String(dateStr).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  if (format === 'iso') return String(dateStr).slice(0, 10);
  const locale = format === 'day' ? 'en-GB' : 'en-US';
  return parsed.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateNights(checkIn, checkOut) {
  const start = Date.parse(`${checkIn}T00:00:00.000Z`);
  const end = Date.parse(`${checkOut}T00:00:00.000Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 86_400_000);
}

export function categoryAssetSlug(name) {
  return String(name || '')
    .toLowerCase()
    .replace('â', 'a');
}

export function buildQueryString(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const str = search.toString();
  return str ? `?${str}` : '';
}
