export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  statusCode?: number;
}

export interface CursorPaginatedData<T = unknown> {
  message?: string;
  data: T[];
  nextCursor: string | null;
  hasNextPage: boolean;
  limit: number;
}

export interface PagePaginatedResponse<T = unknown> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string | string[];
  code?: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
}
