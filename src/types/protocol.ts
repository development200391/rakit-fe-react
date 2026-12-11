/**
 * Kontrak TypeScript 1:1 dengan `rakit_be_rust` (`Rakit Protocol v1`).
 */

export interface ResponseMeta {
  request_id?: string | null;
}

export interface ApiResponse<T> {
  data: T;
  meta: ResponseMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  next_cursor?: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
  meta: ResponseMeta;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: {
    fields?: Record<string, string>;
    field_messages?: Record<string, string[]>;
    expected_version?: number | null;
    received_version?: number;
    [key: string]: unknown;
  };
}

export interface ApiErrorEnvelope {
  error: ApiErrorBody;
  meta?: ResponseMeta;
}

/**
 * Error terstruktur hasil parsing respons error `rakit_be_rust`.
 * Memudahkan pemetaan langsung ke React Hook Form (`fieldErrors`) dan penanganan `409 VERSION_CONFLICT`.
 */
export class RakitApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;
  readonly fieldErrors: Record<string, string>;
  readonly expectedVersion?: number | null;
  readonly receivedVersion?: number;
  readonly details?: ApiErrorBody['details'];

  constructor(status: number, envelope: ApiErrorEnvelope, fallbackRequestId?: string) {
    super(envelope.error.message || 'Terjadi kesalahan pada server.');
    this.name = 'RakitApiError';
    this.status = status;
    this.code = envelope.error.code || 'UNKNOWN_ERROR';
    this.requestId = envelope.meta?.request_id ?? fallbackRequestId;
    this.details = envelope.error.details;
    this.fieldErrors = envelope.error.details?.fields ?? {};
    this.expectedVersion = envelope.error.details?.expected_version;
    this.receivedVersion = envelope.error.details?.received_version;
  }

  get isVersionConflict(): boolean {
    return this.status === 409 && this.code === 'VERSION_CONFLICT';
  }

  get isValidationError(): boolean {
    return this.status === 422 && this.code === 'VALIDATION_ERROR';
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

export type SortDirection = 'asc' | 'desc';

export interface SortItem {
  field: string;
  direction: SortDirection;
}

export type FilterOp = 'eq' | 'in' | 'gte' | 'lte' | 'ilike';

export interface FilterItem {
  field: string;
  op: FilterOp;
  value: string | string[];
}

export interface ListQueryState {
  page: number;
  limit: number;
  cursor?: string;
  search?: string;
  sort: SortItem[];
  filters: FilterItem[];
}

export const DEFAULT_LIST_QUERY: ListQueryState = {
  page: 1,
  limit: 20,
  sort: [],
  filters: [],
};

/**
 * Mengonversi `ListQueryState` menjadi `URLSearchParams` persis sesuai `rakit_be_rust::ListQuery`.
 * Contoh: `page=1&limit=20&sort=-created_at,name&search=mie&filter[status][in]=queued,preparing`
 */
export function serializeListQuery(state: Partial<ListQueryState>): URLSearchParams {
  const params = new URLSearchParams();

  if (state.page && state.page > 0) {
    params.set('page', String(state.page));
  }
  if (state.limit && state.limit > 0) {
    params.set('limit', String(state.limit));
  }
  if (state.cursor) {
    params.set('cursor', state.cursor);
  }
  if (state.search && state.search.trim().length > 0) {
    params.set('search', state.search.trim());
  }
  if (state.sort && state.sort.length > 0) {
    const encodedSort = state.sort
      .map((s) => (s.direction === 'desc' ? `-${s.field}` : s.field))
      .join(',');
    params.set('sort', encodedSort);
  }
  if (state.filters) {
    for (const f of state.filters) {
      const val = Array.isArray(f.value)
        ? f.value.map((v) => v.trim()).filter(Boolean).join(',')
        : f.value.trim();
      if (!val) continue;

      const key = f.op === 'eq' ? `filter[${f.field}]` : `filter[${f.field}][${f.op}]`;
      params.append(key, val);
    }
  }

  return params;
}

/**
 * Mengurai `URLSearchParams` kembali menjadi `ListQueryState` (untuk sinkronisasi FilterBar ↔ URL).
 */
export function parseListQuery(input: string | URLSearchParams): ListQueryState {
  const params = typeof input === 'string' ? new URLSearchParams(input) : input;
  const page = Math.max(1, Number(params.get('page') || 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.get('limit') || 20) || 20));
  const cursor = params.get('cursor') || undefined;
  const search = params.get('search')?.trim() || undefined;

  const sort: SortItem[] = [];
  const rawSort = params.get('sort');
  if (rawSort) {
    for (const part of rawSort.split(',').map((s) => s.trim()).filter(Boolean)) {
      if (part.startsWith('-')) {
        sort.push({ field: part.slice(1), direction: 'desc' });
      } else {
        sort.push({ field: part.replace(/^\+/, ''), direction: 'asc' });
      }
    }
  }

  const filters: FilterItem[] = [];
  for (const [key, val] of params.entries()) {
    if (!key.startsWith('filter[') || !val.trim()) continue;
    const matchOp = /^filter\[([^\]]+)\]\[([^\]]+)\]$/.exec(key);
    const matchEq = /^filter\[([^\]]+)\]$/.exec(key);
    if (matchOp) {
      const field = matchOp[1];
      const op = matchOp[2] as FilterOp;
      filters.push({
        field,
        op,
        value: op === 'in' ? val.split(',').map((s) => s.trim()).filter(Boolean) : val.trim(),
      });
    } else if (matchEq) {
      filters.push({ field: matchEq[1], op: 'eq', value: val.trim() });
    }
  }

  return { page, limit, cursor, search, sort, filters };
}
