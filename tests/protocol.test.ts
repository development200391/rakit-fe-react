import { describe, expect, it, vi } from 'vitest';
import {
  createRakitClient,
  formatDateTime,
  formatRupiah,
  parseListQuery,
  RakitApiError,
  serializeListQuery,
} from '../src';

describe('formatters & Rakit Protocol v1 query serialization', () => {
  it('formats Rupiah integers accurately without floating-point issues', () => {
    expect(formatRupiah(0)).toBe('Rp0');
    expect(formatRupiah(15000)).toBe('Rp15.000');
    expect(formatRupiah(1250000, { withSpace: true })).toBe('Rp 1.250.000');
    expect(formatRupiah(-5000)).toBe('-Rp5.000');
    expect(formatDateTime('2026-12-11T05:00:00Z')).toContain('2026');
  });

  it('serializes and parses ListQuery identically to rakit_be_rust', () => {
    const params = serializeListQuery({
      page: 2,
      limit: 20,
      search: 'mie gacoan',
      sort: [
        { field: 'created_at', direction: 'desc' },
        { field: 'name', direction: 'asc' },
      ],
      filters: [
        { field: 'status', op: 'eq', value: 'active' },
        { field: 'category_id', op: 'in', value: ['1', '2'] },
        { field: 'created_at', op: 'gte', value: '2026-12-01' },
        { field: 'created_at', op: 'lte', value: '2026-12-10' },
      ],
    });

    expect(params.get('page')).toBe('2');
    expect(params.get('limit')).toBe('20');
    expect(params.get('sort')).toBe('-created_at,name');
    expect(params.get('search')).toBe('mie gacoan');
    expect(params.get('filter[status]')).toBe('active');
    expect(params.get('filter[category_id][in]')).toBe('1,2');
    expect(params.get('filter[created_at][gte]')).toBe('2026-12-01');
    expect(params.get('filter[created_at][lte]')).toBe('2026-12-10');

    const parsed = parseListQuery(params);
    expect(parsed.page).toBe(2);
    expect(parsed.sort).toEqual([
      { field: 'created_at', direction: 'desc' },
      { field: 'name', direction: 'asc' },
    ]);
    expect(parsed.filters).toHaveLength(4);
    expect(parsed.filters[1]).toEqual({
      field: 'category_id',
      op: 'in',
      value: ['1', '2'],
    });
  });
});

describe('createRakitClient', () => {
  it('injects Idempotency-Key on idempotent POST and supports ETag 304 caching', async () => {
    const fetchMock = vi.fn<typeof fetch>();

    // 1. POST with idempotent: true
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: { id: 'ord_1' }, meta: { request_id: 'req_1' } }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const client = createRakitClient({ baseUrl: 'https://api.mejaq.test', fetchFn: fetchMock });
    const created = await client.post<{ id: string }>(
      '/api/v1/t/warung-budi/orders',
      { items: [] },
      { idempotent: true },
    );
    expect(created.data.id).toBe('ord_1');
    const postHeaders = new Headers(fetchMock.mock.calls[0][1]?.headers);
    expect(postHeaders.get('Idempotency-Key')).toBeTruthy();

    // 2. GET with ETag -> stores payload, then 304 returns cached payload!
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: [{ id: 1, name: 'Mie' }], meta: {} }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ETag: 'W/"v5"' },
      }),
    );
    fetchMock.mockResolvedValueOnce(
      new Response(null, { status: 304, headers: { ETag: 'W/"v5"' } }),
    );

    const first = await client.get<Array<{ id: number; name: string }>>('/api/v1/menu', {
      useEtag: true,
    });
    const second = await client.get<Array<{ id: number; name: string }>>('/api/v1/menu', {
      useEtag: true,
    });
    expect(first.data[0].name).toBe('Mie');
    expect(second.data[0].name).toBe('Mie');

    const secondHeaders = new Headers(fetchMock.mock.calls[2][1]?.headers);
    expect(secondHeaders.get('If-None-Match')).toBe('W/"v5"');
  });

  it('parses 422 field errors, 409 version conflicts, and fires onUnauthorized on 401', async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi.fn<typeof fetch>();
    const client = createRakitClient({
      baseUrl: 'https://api.mejaq.test',
      fetchFn: fetchMock,
      onUnauthorized,
    });

    // 422 ValidationError
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Input tidak valid.',
            details: { fields: { price: 'Minimal Rp100' } },
          },
          meta: { request_id: 'req_422' },
        }),
        { status: 422, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(client.post('/api/v1/admin/menu', {})).rejects.toSatisfy((err: unknown) => {
      return (
        err instanceof RakitApiError &&
        err.isValidationError &&
        err.fieldErrors.price === 'Minimal Rp100' &&
        err.requestId === 'req_422'
      );
    });

    // 409 VersionConflict
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            code: 'VERSION_CONFLICT',
            message: 'Data telah diperbarui.',
            details: { expected_version: 4, received_version: 3 },
          },
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(client.patch('/api/v1/admin/menu/1', {})).rejects.toSatisfy((err: unknown) => {
      return (
        err instanceof RakitApiError &&
        err.isVersionConflict &&
        err.expectedVersion === 4 &&
        err.receivedVersion === 3
      );
    });

    // 401 Unauthorized
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Login dulu' } }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    await expect(client.get('/api/v1/admin/menu')).rejects.toBeInstanceOf(RakitApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});
