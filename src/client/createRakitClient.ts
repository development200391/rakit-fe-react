import {
  type ApiErrorEnvelope,
  type ApiResponse,
  type ListQueryState,
  type PaginatedResponse,
  RakitApiError,
  serializeListQuery,
} from '../types/protocol';

export interface RakitClientOptions {
  baseUrl?: string;
  /** Default `'include'` agar `HttpOnly Cookie` dari `rakit_be_rust` otomatis terkirim. */
  credentials?: RequestCredentials;
  /** Opsional header Bearer token jika aplikasi memakai token in-memory. */
  getAccessToken?: () => string | null | undefined;
  /** Callback saat API mengembalikan `401 UNAUTHORIZED`. */
  onUnauthorized?: () => void;
  /** Opsional custom `fetch` (berguna untuk SSR / unit test). */
  fetchFn?: typeof fetch;
}

export interface RakitRequestOptions {
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Jika `true`, otomatis menyisipkan header `Idempotency-Key` (UUID v4/random). */
  idempotent?: boolean;
  /** Gunakan kunci idempotency tertentu (misal saat retry manual). */
  idempotencyKey?: string;
  /** Jika `true`, memanfaatkan cache `ETag` / `If-None-Match` (`304 Not Modified`). */
  useEtag?: boolean;
}

interface EtagCacheEntry {
  etag: string;
  payload: unknown;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Membuat HTTP Client terstandar yang sinkron penuh dengan `rakit_be_rust`:
 * - Otomatis menyisipkan `Idempotency-Key` pada mutasi kritis (`{ idempotent: true }`),
 * - Mendukung `ETag` / `If-None-Match` (`304 Not Modified`) untuk katalog menu,
 * - Mengonversi seluruh error server menjadi `RakitApiError` (`fieldErrors`, `isVersionConflict`, `requestId`).
 */
export function createRakitClient(options: RakitClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? '').replace(/\/$/, '');
  const credentials = options.credentials ?? 'include';
  const fetchImpl = options.fetchFn ?? fetch;
  const etagCache = new Map<string, EtagCacheEntry>();

  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    reqOpts: RakitRequestOptions = {},
  ): Promise<T> {
    const url = path.startsWith('http://') || path.startsWith('https://')
      ? path
      : `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

    const headers = new Headers(reqOpts.headers);
    headers.set('Accept', 'application/json');

    const token = options.getAccessToken?.();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    if (reqOpts.idempotencyKey) {
      headers.set('Idempotency-Key', reqOpts.idempotencyKey);
    } else if (reqOpts.idempotent) {
      headers.set('Idempotency-Key', generateIdempotencyKey());
    }

    if (method === 'GET' && reqOpts.useEtag) {
      const cached = etagCache.get(url);
      if (cached) {
        headers.set('If-None-Match', cached.etag);
      }
    }

    let encodedBody: BodyInit | undefined;
    if (body !== undefined) {
      if (body instanceof FormData) {
        encodedBody = body;
      } else {
        headers.set('Content-Type', 'application/json');
        encodedBody = JSON.stringify(body);
      }
    }

    const res = await fetchImpl(url, {
      method,
      headers,
      body: encodedBody,
      credentials,
      signal: reqOpts.signal,
    });

    if (res.status === 304 && method === 'GET' && reqOpts.useEtag) {
      const cached = etagCache.get(url);
      if (cached) {
        return cached.payload as T;
      }
    }

    const reqId = res.headers.get('x-request-id') ?? undefined;

    if (!res.ok) {
      let envelope: ApiErrorEnvelope = {
        error: {
          code: 'HTTP_ERROR',
          message: res.statusText || 'Permintaan gagal diproses.',
        },
      };
      try {
        const parsed = (await res.json()) as Partial<ApiErrorEnvelope>;
        if (parsed && parsed.error) {
          envelope = parsed as ApiErrorEnvelope;
        }
      } catch {
        // Non-JSON error body fallback
      }

      if (res.status === 401) {
        options.onUnauthorized?.();
      }
      throw new RakitApiError(res.status, envelope, reqId);
    }

    if (res.status === 204) {
      return undefined as T;
    }

    const data = (await res.json()) as T;

    if (method === 'GET' && reqOpts.useEtag) {
      const etag = res.headers.get('etag');
      if (etag) {
        etagCache.set(url, { etag, payload: data });
      }
    }

    return data;
  }

  return {
    get<T>(path: string, reqOpts?: RakitRequestOptions): Promise<ApiResponse<T>> {
      return request<ApiResponse<T>>('GET', path, undefined, reqOpts);
    },

    list<T>(
      path: string,
      query?: Partial<ListQueryState>,
      reqOpts?: RakitRequestOptions,
    ): Promise<PaginatedResponse<T>> {
      const qs = query ? serializeListQuery(query).toString() : '';
      const fullPath = qs ? `${path}${path.includes('?') ? '&' : '?'}${qs}` : path;
      return request<PaginatedResponse<T>>('GET', fullPath, undefined, reqOpts);
    },

    post<T>(path: string, body?: unknown, reqOpts?: RakitRequestOptions): Promise<ApiResponse<T>> {
      return request<ApiResponse<T>>('POST', path, body, reqOpts);
    },

    put<T>(path: string, body?: unknown, reqOpts?: RakitRequestOptions): Promise<ApiResponse<T>> {
      return request<ApiResponse<T>>('PUT', path, body, reqOpts);
    },

    patch<T>(path: string, body?: unknown, reqOpts?: RakitRequestOptions): Promise<ApiResponse<T>> {
      return request<ApiResponse<T>>('PATCH', path, body, reqOpts);
    },

    delete<T = void>(path: string, body?: unknown, reqOpts?: RakitRequestOptions): Promise<ApiResponse<T>> {
      return request<ApiResponse<T>>('DELETE', path, body, reqOpts);
    },

    clearEtagCache(): void {
      etagCache.clear();
    },
  };
}

export type RakitClient = ReturnType<typeof createRakitClient>;
