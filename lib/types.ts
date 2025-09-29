
export type User = { id: number; name: string };

export type Activity = {
  id: number;
  userId: number;
  user: User;
  projectId: number;
  websiteId: number;
  type: string;
  status: 'COMPLETED' | 'FAILED' | 'IN_PROGRESS';
  subject: string;
  description: string;
  supportTicket?: string;
  requestId?: string;
  applicationId?: string;
  createdAt: string;
  updatedAt: string;
  information?: any;
};

export type SortBy = 'createdAt' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';
export type CacheState = 'all' | 'disabled' | 'enabled';

export type Filters = {
  q?: string;
  status?: Activity['status'];
  subject?: string;
  type?: string;
  fromTs?: number;
  toTs?: number;
  websiteId?: number;
  sortBy?: SortBy;
  order?: SortOrder;
  rulePath?: string;
  cacheState?: CacheState;
  page?: number;
  pageSize?: number;
};

export type Options = {
  statuses: Array<Activity['status']>;
  subjects: string[];
  types: string[];
  websiteIds: number[];
  rules: string[];
};

export type ApiResponse = {
  items: Activity[];
  total: number;
  options: Options;
};
