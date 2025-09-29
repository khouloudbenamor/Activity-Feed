
import { Filters } from './types';

export function toQuery(f: Filters): string {
  const params = new URLSearchParams();
  if (f.q) params.set('q', f.q);
  if (f.status) params.set('status', f.status);
  if (f.subject) params.set('subject', f.subject);
  if (f.type) params.set('type', f.type);
  if (typeof f.fromTs === 'number') params.set('fromTs', String(f.fromTs));
  if (typeof f.toTs === 'number') params.set('toTs', String(f.toTs));
  if (typeof f.websiteId === 'number') params.set('websiteId', String(f.websiteId));
    if (f.sortBy) params.set('sortBy', f.sortBy);
  if (f.order && f.order !== 'desc') params.set('order', f.order);
  if (f.rulePath) params.set('rulePath', f.rulePath);
  if (f.cacheState && f.cacheState !== 'all') params.set('cacheState', f.cacheState);
  if (typeof f.page === 'number' && f.page > 1) params.set('page', String(f.page));
  if (typeof f.pageSize === 'number' && f.pageSize !== 12) params.set('pageSize', String(f.pageSize));
  return params.toString();
}

export function parseNumber(input?: string | string[]): number | undefined {
  if (!input) return undefined;
  const inputValue = Array.isArray(input) ? input[0] : input;
  const n = Number(inputValue);
  return Number.isFinite(n) ? n : undefined;
}
// parseNumber fonction safely converts query param values (string or string[]) to a finite number—or undefined if invalid—to avoid NaN/Infinity issues