import { z } from 'zod';
import { PAGINATION_DEFAULTS } from '../../constants/index.js';

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(PAGINATION_DEFAULTS.PAGE),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION_DEFAULTS.MAX_LIMIT)
    .default(PAGINATION_DEFAULTS.LIMIT),
  sort: z.string().trim().max(64).default(PAGINATION_DEFAULTS.DEFAULT_SORT),
  q: z.string().trim().max(100).optional().default(''),
});

export function toOffsetLimit({ page = PAGINATION_DEFAULTS.PAGE, limit = PAGINATION_DEFAULTS.LIMIT } = {}) {
  const safePage = Math.max(1, Number(page) || PAGINATION_DEFAULTS.PAGE);
  const safeLimit = Math.min(
    PAGINATION_DEFAULTS.MAX_LIMIT,
    Math.max(1, Number(limit) || PAGINATION_DEFAULTS.LIMIT),
  );
  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
}

export function buildPagination({ page, limit, total }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1 && total > 0,
  };
}

export function parseSort(sortParam, allowedMap = { createdAt: 'createdAt' }, fallbackField = 'createdAt') {
  const raw = String(sortParam || PAGINATION_DEFAULTS.DEFAULT_SORT).trim();
  const descending = raw.startsWith('-');
  const key = descending ? raw.slice(1) : raw;
  const target = allowedMap[key] || allowedMap[fallbackField] || fallbackField;
  return {
    field: target,
    direction: descending ? 'DESC' : 'ASC',
    order: [[target, descending ? 'DESC' : 'ASC']],
  };
}
