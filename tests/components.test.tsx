import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  CurrencyInput,
  DataGrid,
  DEFAULT_LIST_QUERY,
  FilterBar,
  Modal,
  RakitThemeProvider,
  StatusPill,
  Switch,
  ToastProvider,
  useRakitList,
  useRakitTheme,
  useToast,
  createRakitClient,
  type ColumnDef,
  type ListQueryState,
} from '../src';

interface MenuRow {
  id: string;
  name: string;
  price: number;
  status: string;
}

describe('RakitThemeProvider & UI Primitives', () => {
  it('applies custom CSS variable overrides and toggles dark mode', async () => {
    const user = userEvent.setup();
    function ThemeToggleProbe() {
      const { mode, toggleMode } = useRakitTheme();
      return <Button onClick={toggleMode}>Mode: {mode}</Button>;
    }

    const { container } = render(
      <RakitThemeProvider theme={{ primary: '#0F172A', accent: '#FF6B00' }}>
        <ThemeToggleProbe />
      </RakitThemeProvider>,
    );

    const wrapper = container.querySelector('[data-rakit-theme]') as HTMLElement;
    expect(wrapper.style.getPropertyValue('--rakit-accent')).toBe('#FF6B00');
    expect(wrapper.getAttribute('data-rakit-theme')).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Mode: light' }));
    expect(wrapper.getAttribute('data-rakit-theme')).toBe('dark');
  });

  it('formats CurrencyInput cleanly as integer Rupiah and handles Button loading + Switch + StatusPill', async () => {
    const user = userEvent.setup();
    function FormProbe() {
      const [price, setPrice] = useState(12000);
      const [available, setAvailable] = useState(true);
      return (
        <div>
          <CurrencyInput label="Harga Menu" value={price} onChange={setPrice} />
          <span data-testid="raw-price">{price}</span>
          <Switch label="Stok Tersedia" checked={available} onCheckedChange={setAvailable} />
          <StatusPill status="preparing" />
          <Button loading>Simpan</Button>
        </div>
      );
    }

    render(<FormProbe />);
    const input = screen.getByLabelText('Harga Menu') as HTMLInputElement;
    expect(input.value).toBe('12.000');

    await user.clear(input);
    await user.type(input, '25500');
    expect(screen.getByTestId('raw-price')).toHaveTextContent('25500');
    expect(input.value).toBe('25.500');

    const sw = screen.getByRole('switch');
    expect(sw).toHaveAttribute('data-state', 'checked');
    await user.click(sw);
    expect(sw).toHaveAttribute('data-state', 'unchecked');

    expect(screen.getByText('Dimasak')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Simpan' })).toBeDisabled();
  });

  it('opens Modal and displays Toast notifications', async () => {
    const user = userEvent.setup();
    function InteractiveProbe() {
      const [open, setOpen] = useState(false);
      const { toast } = useToast();
      return (
        <>
          <Button onClick={() => setOpen(true)}>Buka Modal</Button>
          <Button
            onClick={() =>
              toast({ title: 'Menu disimpan', variant: 'success', durationMs: 0 })
            }
          >
            Tampilkan Toast
          </Button>
          <Modal open={open} onOpenChange={setOpen} title="Pilih Level Pedas">
            <p>Level 1 sampai 8</p>
          </Modal>
        </>
      );
    }

    render(
      <ToastProvider>
        <InteractiveProbe />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Buka Modal' }));
    expect(screen.getByText('Pilih Level Pedas')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tutup' }));
    await user.click(screen.getByRole('button', { name: 'Tampilkan Toast' }));
    expect(screen.getByText('Menu disimpan')).toBeInTheDocument();
  });

  it('keeps the toast viewport inside narrow screens and merges viewportClassName', () => {
    const { unmount } = render(
      <ToastProvider>
        <span />
      </ToastProvider>,
    );
    const viewport = screen.getByRole('region', { name: 'Notifikasi' });
    // Layar sempit: dibatasi kiri & kanan (tidak `w-full` + `right-4` yang terpotong di kiri).
    expect(viewport).toHaveClass('fixed', 'left-4', 'right-4', 'sm:left-auto', 'sm:w-full', 'sm:max-w-sm');
    expect(viewport).not.toHaveClass('w-full');
    expect(viewport).toHaveAttribute('aria-live', 'polite');
    unmount();

    render(
      <ToastProvider viewportClassName="top-auto bottom-24">
        <span />
      </ToastProvider>,
    );
    const custom = screen.getByRole('region', { name: 'Notifikasi' });
    expect(custom).toHaveClass('top-auto', 'bottom-24', 'left-4', 'right-4');
    expect(custom.className).not.toContain('safe-area-inset-top');
  });
});

describe('FilterBar + DataGrid + useRakitList', () => {
  const columns: ColumnDef<MenuRow, unknown>[] = [
    { id: 'name', accessorKey: 'name', header: 'Nama Menu' },
    { id: 'price', accessorKey: 'price', header: 'Harga' },
    {
      id: 'status',
      accessorKey: 'status',
      header: 'Status',
      enableSorting: false,
      cell: ({ row }) => <StatusPill status={row.original.status} />,
    },
  ];

  it('updates filters (eq, in), sorts asc->desc->none, and resets cleanly', async () => {
    const user = userEvent.setup();

    function GridHost() {
      const [query, setQuery] = useState<ListQueryState>(DEFAULT_LIST_QUERY);
      return (
        <div>
          <FilterBar
            value={query}
            onChange={setQuery}
            debounceMs={10}
            filters={[
              {
                type: 'select',
                field: 'category',
                label: 'Kategori',
                options: [
                  { label: 'Mie', value: 'mie' },
                  { label: 'Dimsum', value: 'dimsum' },
                ],
              },
              {
                type: 'multi-select',
                field: 'status',
                label: 'Status',
                options: [
                  { label: 'Antre', value: 'queued' },
                  { label: 'Dimasak', value: 'preparing' },
                ],
              },
            ]}
          />
          <DataGrid
            data={[{ id: '1', name: 'Mie Hompimpa', price: 11000, status: 'queued' }]}
            columns={columns}
            query={query}
            onQueryChange={setQuery}
            pagination={{ page: query.page, limit: 20, total: 45, total_pages: 3 }}
          />
          <pre data-testid="query-json">{JSON.stringify(query)}</pre>
        </div>
      );
    }

    render(<GridHost />);

    // Select filter -> eq
    await user.selectOptions(screen.getByLabelText('Kategori'), 'mie');
    expect(screen.getByTestId('query-json').textContent).toContain('"field":"category","op":"eq","value":"mie"');

    // Multi-select filter -> in
    await user.click(screen.getByRole('button', { name: 'Antre' }));
    await user.click(screen.getByRole('button', { name: 'Dimasak' }));
    expect(screen.getByTestId('query-json').textContent).toContain('"op":"in","value":["queued","preparing"]');

    // Click column sort: asc -> desc -> none
    const sortBtn = screen.getByRole('button', { name: 'Nama Menu' });
    await user.click(sortBtn);
    expect(screen.getByTestId('query-json').textContent).toContain('"field":"name","direction":"asc"');
    await user.click(sortBtn);
    expect(screen.getByTestId('query-json').textContent).toContain('"field":"name","direction":"desc"');
    await user.click(sortBtn);
    expect(screen.getByTestId('query-json').textContent).toContain('"sort":[]');

    // Pagination next page
    await user.click(screen.getByRole('button', { name: 'Halaman berikutnya' }));
    expect(screen.getByTestId('query-json').textContent).toContain('"page":2');

    // Reset filter
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }));
    expect(screen.getByTestId('query-json').textContent).toContain('"filters":[]');
  });

  it('fetches paginated data through useRakitList + TanStack Query', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [{ id: '1', name: 'Udang Keju', price: 11000, status: 'active' }],
          pagination: { page: 1, limit: 20, total: 1, total_pages: 1 },
          meta: { request_id: 'req_list_1' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    const client = createRakitClient({ baseUrl: 'https://api.mejaq.test', fetchFn: fetchMock });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    function ListProbe() {
      const { data, pagination, isLoading, query, setQuery } = useRakitList<MenuRow>({
        client,
        queryKey: ['menus'],
        endpoint: '/api/v1/admin/menu',
      });
      return (
        <DataGrid
          data={data}
          pagination={pagination}
          loading={isLoading}
          query={query}
          onQueryChange={setQuery}
          columns={columns}
        />
      );
    }

    render(
      <QueryClientProvider client={qc}>
        <ListProbe />
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Udang Keju')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.mejaq.test/api/v1/admin/menu?page=1&limit=20');
  });
});
