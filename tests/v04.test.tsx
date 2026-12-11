import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRakitClient, RakitApiError, Spinner } from '../src';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const unauthorized = () => json(401, { error: { code: 'UNAUTHORIZED', message: 'Sesi berakhir.' } });
const ok = (data: unknown) => json(200, { data, meta: {} });

const BASE = 'https://api.mejaq.test';
const REFRESH = `${BASE}/api/v1/auth/refresh`;

function urlOf(call: unknown[]): string {
  return String(call[0]);
}

describe('createRakitClient automatic session refresh (v0.4)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('refreshes once on 401 and retries the request with the same Idempotency-Key', async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi.fn<typeof fetch>();
    fetchMock
      .mockResolvedValueOnce(unauthorized())
      .mockResolvedValueOnce(ok({ user: 'kasir' }))
      .mockResolvedValueOnce(ok({ id: 'ord_1' }));
    const client = createRakitClient({
      baseUrl: BASE,
      fetchFn: fetchMock,
      onUnauthorized,
      refresh: { path: '/api/v1/auth/refresh' },
    });

    const res = await client.patch<{ id: string }>('/api/v1/cashier/orders/1/confirm-payment', { version: 1 }, { idempotent: true });

    expect(res.data.id).toBe('ord_1');
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(urlOf(fetchMock.mock.calls[1])).toBe(REFRESH);
    expect(fetchMock.mock.calls[1][1]?.method).toBe('POST');
    expect(fetchMock.mock.calls[1][1]?.credentials).toBe('include');
    const first = new Headers(fetchMock.mock.calls[0][1]?.headers);
    const retry = new Headers(fetchMock.mock.calls[2][1]?.headers);
    expect(first.get('Idempotency-Key')).toBeTruthy();
    expect(retry.get('Idempotency-Key')).toBe(first.get('Idempotency-Key'));
    expect(fetchMock.mock.calls[2][1]?.body).toBe(JSON.stringify({ version: 1 }));
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('shares one refresh between concurrent 401 responses', async () => {
    let refreshCalls = 0;
    let authorized = false;
    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      const url = String(input);
      if (url === REFRESH) {
        refreshCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 10));
        authorized = true;
        return ok({ refreshed: true });
      }
      return authorized ? ok({ url }) : unauthorized();
    });
    const client = createRakitClient({ baseUrl: BASE, fetchFn: fetchMock, refresh: { path: '/api/v1/auth/refresh' } });

    const results = await Promise.all([
      client.get<{ url: string }>('/api/v1/cashier/orders'),
      client.get<{ url: string }>('/api/v1/kds/orders'),
      client.get<{ url: string }>('/api/v1/auth/me'),
    ]);

    expect(refreshCalls).toBe(1);
    expect(results.map((r) => r.data.url)).toEqual([
      `${BASE}/api/v1/cashier/orders`,
      `${BASE}/api/v1/kds/orders`,
      `${BASE}/api/v1/auth/me`,
    ]);
  });

  it('serializes the refresh through the Web Locks API when available', async () => {
    const request = vi.fn(async (_name: string, cb: () => Promise<boolean>) => cb());
    vi.stubGlobal('navigator', { ...globalThis.navigator, locks: { request } });
    const fetchMock = vi.fn<typeof fetch>();
    fetchMock.mockResolvedValueOnce(unauthorized()).mockResolvedValueOnce(ok({})).mockResolvedValueOnce(ok({ n: 1 }));
    const client = createRakitClient({
      baseUrl: BASE,
      fetchFn: fetchMock,
      refresh: { path: '/api/v1/auth/refresh', lockName: 'mejaq-refresh' },
    });

    await client.get('/api/v1/auth/me');

    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0][0]).toBe('mejaq-refresh');
  });

  it('calls onUnauthorized and throws when the refresh fails', async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi.fn<typeof fetch>();
    fetchMock.mockResolvedValueOnce(unauthorized()).mockResolvedValueOnce(unauthorized());
    const client = createRakitClient({
      baseUrl: BASE,
      fetchFn: fetchMock,
      onUnauthorized,
      refresh: { path: '/api/v1/auth/refresh' },
    });

    const error = await client.get('/api/v1/auth/me').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(RakitApiError);
    expect((error as RakitApiError).status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('never refreshes for skipAuthRefresh requests or the refresh endpoint itself', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => unauthorized());
    const client = createRakitClient({ baseUrl: BASE, fetchFn: fetchMock, refresh: { path: '/api/v1/auth/refresh' } });

    await expect(
      client.post('/api/v1/auth/login', { email: 'a@b.c', password: 'x' }, { skipAuthRefresh: true }),
    ).rejects.toBeInstanceOf(RakitApiError);
    await expect(client.post('/api/v1/auth/refresh')).rejects.toBeInstanceOf(RakitApiError);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.map(urlOf)).toEqual([`${BASE}/api/v1/auth/login`, REFRESH]);
  });

  it('keeps the old behaviour without a refresh option', async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi.fn<typeof fetch>(async () => unauthorized());
    const client = createRakitClient({ baseUrl: BASE, fetchFn: fetchMock, onUnauthorized });

    await expect(client.get('/api/v1/auth/me')).rejects.toBeInstanceOf(RakitApiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

describe('Spinner (v0.4)', () => {
  it('renders an accessible loading indicator', () => {
    render(<Spinner size="lg" label="Memuat pesanan" className="m-4" />);
    const status = screen.getByRole('status', { name: 'Memuat pesanan' });
    expect(status).toHaveClass('m-4');
    expect(status.querySelector('svg')).toHaveClass('animate-spin', 'h-10', 'w-10');
  });
});
