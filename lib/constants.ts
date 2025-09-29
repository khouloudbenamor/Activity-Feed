import type { Activity, SortBy, SortOrder } from './types';

export const API = {
  ACTIVITIES: '/api/activities',
  WEBSITE: (id: number) => `/api/websites/${id}`,
};

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 12;
export const PAGE_SIZE_OPTIONS = [12, 25, 50];

export const DEFAULT_SORT_BY: SortBy = 'updatedAt';
export const DEFAULT_SORT_ORDER: SortOrder = 'desc';

export const STATUS_LABELS: Record<Activity['status'], string> = {
  COMPLETED: 'SUCCESS',
  FAILED: 'FAILED',
  IN_PROGRESS: 'IN PROGRESS',
};

export const DATE_TIME_FORMAT: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false, // local time (pas UTC forcé)
};
