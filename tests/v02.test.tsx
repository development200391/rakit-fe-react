import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  AppShell,
  Button,
  Can,
  ConfirmDialog,
  ErrorBoundary,
  ImageUpload,
  NetworkStatusBanner,
  PageHeader,
  RakitApiError,
  RakitRoleProvider,
  RakitThemeProvider,
  StatCard,
  Tabs,
  useOptimisticVersion,
  useRakitStream,
  useUrlQueryState,
} from '../src';

describe('v0.2 Layout, Feedback, RBAC & Upload Components', () => {
  it('renders AppShell, PageHeader, StatCard, Tabs, and ConfirmDialog', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    function DashboardProbe() {
      const [tab, setTab] = useState('mie');
      const [confirmOpen, setConfirmOpen] = useState(false);

      return (
        <RakitThemeProvider>
          <AppShell
            brand={<span>MejaQ Admin</span>}
            navItems={[
              { key: 'orders', label: 'Pesanan', active: true },
              { key: 'menu', label: 'Menu' },
            ]}
          >
            <PageHeader
              title="Daftar Menu"
              breadcrumbs={[{ label: 'Outlet' }, { label: 'Menu' }]}
              actions={<Button onClick={() => setConfirmOpen(true)}>Hapus</Button>}
            />
            <StatCard title="Omzet Hari Ini" value="Rp2.450.000" delta="+18%" />
            <Tabs
              value={tab}
              onChange={setTab}
              items={[
                { value: 'mie', label: 'Mie' },
                { value: 'dimsum', label: 'Dimsum' },
              ]}
            />
            <span data-testid="active-tab">{tab}</span>
            <ConfirmDialog
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              title="Hapus menu ini?"
              confirmLabel="Ya, Hapus"
              onConfirm={onConfirm}
            />
          </AppShell>
        </RakitThemeProvider>
      );
    }

    render(<DashboardProbe />);
    expect(screen.getByText('MejaQ Admin')).toBeInTheDocument();
    expect(screen.getByText('Rp2.450.000')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Dimsum' }));
    expect(screen.getByTestId('active-tab')).toHaveTextContent('dimsum');

    await user.click(screen.getByRole('button', { name: 'Hapus' }));
    await user.click(screen.getByRole('button', { name: 'Ya, Hapus' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('enforces RBAC via Can + RakitRoleProvider, catches crashes via ErrorBoundary, and shows NetworkStatusBanner offline', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    let shouldThrow = true;
    function BuggyWidget() {
      if (shouldThrow) throw new Error('Render crash!');
      return <span>Widget Sehat</span>;
    }

    render(
      <RakitRoleProvider role="cashier">
        <NetworkStatusBanner isOnlineOverride={false} />
        <Can roles={['owner']}>
          <button>Hapus Outlet</button>
        </Can>
        <Can roles={['owner', 'cashier']}>
          <button>Konfirmasi Bayar</button>
        </Can>
        <ErrorBoundary>
          <BuggyWidget />
        </ErrorBoundary>
      </RakitRoleProvider>,
    );

    expect(screen.getByText(/Koneksi internet terputus/i)).toBeInTheDocument();
    expect(screen.queryByText('Hapus Outlet')).not.toBeInTheDocument();
    expect(screen.getByText('Konfirmasi Bayar')).toBeInTheDocument();
    expect(screen.getByText('Terjadi kesalahan tampilan')).toBeInTheDocument();

    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: 'Coba Lagi' }));
    expect(screen.getByText('Widget Sehat')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it('validates file type & size in ImageUpload', async () => {
    const onSelectFile = vi.fn();
    render(
      <ImageUpload
        label="Foto Menu"
        maxSizeMb={1}
        compressToWebP={false}
        onSelectFile={onSelectFile}
      />,
    );

    const input = screen.getByLabelText('Foto Menu') as HTMLInputElement;

    // File non-gambar ditolak
    const badFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(input, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Format file tidak didukung/i);
    });
    expect(onSelectFile).not.toHaveBeenCalled();

    // File gambar valid diterima
    const goodFile = new File(['fake-png'], 'mie.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [goodFile] } });
    await waitFor(() => {
      expect(onSelectFile).toHaveBeenCalledTimes(1);
    });
  });
});

describe('v0.2 Hooks: useOptimisticVersion, useRakitStream & useUrlQueryState', () => {
  it('detects 409 VERSION_CONFLICT in useOptimisticVersion and syncs from server', async () => {
    const user = userEvent.setup();
    const onConflict = vi.fn();

    function OptimisticProbe() {
      const { data, version, conflict, runMutation, syncFromServer } = useOptimisticVersion({
        initialData: { name: 'Mie Suit' },
        initialVersion: 2,
        onConflict,
      });

      return (
        <div>
          <span data-testid="ver">{version}</span>
          <span data-testid="name">{data.name}</span>
          {conflict && <span data-testid="conflict">{conflict.expectedVersion}</span>}
          <Button
            onClick={() =>
              void runMutation(async (curVer) => {
                throw new RakitApiError(409, {
                  error: {
                    code: 'VERSION_CONFLICT',
                    message: 'Versi usang',
                    details: { expected_version: 3, received_version: curVer },
                  },
                });
              })
            }
          >
            Simpan Konflik
          </Button>
          <Button onClick={() => syncFromServer({ name: 'Mie Baru' }, 3)}>Sync Server</Button>
        </div>
      );
    }

    render(<OptimisticProbe />);
    await user.click(screen.getByRole('button', { name: 'Simpan Konflik' }));

    await waitFor(() => {
      expect(screen.getByTestId('conflict')).toHaveTextContent('3');
    });
    expect(onConflict).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Sync Server' }));
    expect(screen.getByTestId('ver')).toHaveTextContent('3');
    expect(screen.getByTestId('name')).toHaveTextContent('Mie Baru');
    expect(screen.queryByTestId('conflict')).not.toBeInTheDocument();
  });

  it('fetches SSE short-lived ticket and receives named JSON events in useRakitStream', async () => {
    const received: Array<{ event: string; data: unknown }> = [];
    const listeners = new Map<string, (ev: MessageEvent) => void>();
    let capturedUrl = '';
    let mockInstance: { onopen?: () => void; close: ReturnType<typeof vi.fn> } | null = null;

    const factory = (url: string) => {
      capturedUrl = url;
      const es = {
        onopen: undefined as (() => void) | undefined,
        onerror: undefined as (() => void) | undefined,
        addEventListener: (name: string, fn: (ev: MessageEvent) => void) => {
          listeners.set(name, fn);
        },
        close: vi.fn(),
      };
      mockInstance = es;
      return es as unknown as EventSource;
    };

    function StreamProbe() {
      const { status } = useRakitStream({
        url: '/api/v1/kds/stream',
        events: ['order.queued'],
        getTicket: async () => 'sse_ticket_99',
        eventSourceFactory: factory,
        onEvent: (event, data) => received.push({ event, data }),
      });
      return <span data-testid="sse-status">{status}</span>;
    }

    render(<StreamProbe />);

    await waitFor(() => {
      expect(capturedUrl).toBe('/api/v1/kds/stream?ticket=sse_ticket_99');
    });

    act(() => {
      mockInstance!.onopen?.();
      listeners.get('order.queued')?.({ data: '{"queue":"A-007"}' } as MessageEvent);
    });

    await waitFor(() => {
      expect(screen.getByTestId('sse-status')).toHaveTextContent('open');
    });
    expect(received).toEqual([{ event: 'order.queued', data: { queue: 'A-007' } }]);
  });

  it('syncs ListQueryState with window.location.search via useUrlQueryState', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/admin/menu?page=2&search=udang');

    function UrlProbe() {
      const [q, setQ] = useUrlQueryState();
      return (
        <div>
          <span data-testid="q-page">{q.page}</span>
          <span data-testid="q-search">{q.search}</span>
          <Button onClick={() => setQ({ ...q, page: 3, search: 'pangsit' })}>Update</Button>
        </div>
      );
    }

    render(<UrlProbe />);
    expect(screen.getByTestId('q-page')).toHaveTextContent('2');
    expect(screen.getByTestId('q-search')).toHaveTextContent('udang');

    await user.click(screen.getByRole('button', { name: 'Update' }));
    expect(window.location.search).toContain('page=3');
    expect(window.location.search).toContain('search=pangsit');
  });
});
