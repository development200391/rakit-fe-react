import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
  Button,
  CurrencyInput,
  FormField,
  FormSubmitButton,
  Input,
  PrintSheet,
  RakitApiError,
  RakitForm,
  ReceiptDivider,
  ReceiptRow,
  formatRupiah,
  useRakitForm,
  useThermalPrint,
} from '../src';

const menuSchema = z.object({
  name: z.string().min(2, 'Nama menu minimal 2 karakter'),
  price: z.number().min(100, 'Harga minimal Rp100'),
});

type MenuFormValues = z.infer<typeof menuSchema>;

describe('v0.3 RakitForm + Zod + 422 Server Error Mapping', () => {
  it('validates client-side with Zod and maps 422 server fieldErrors & 409 root errors automatically', async () => {
    const user = userEvent.setup();
    let mode: '422' | '409' | 'ok' = '422';
    const onSuccess = vi.fn();

    function MenuFormProbe() {
      const form = useRakitForm<MenuFormValues>({
        schema: menuSchema,
        defaultValues: { name: '', price: 0 },
      });

      const handleSubmit = async (values: MenuFormValues) => {
        if (mode === '422') {
          throw new RakitApiError(422, {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Input tidak valid.',
              details: {
                fields: { name: 'Nama menu sudah terdaftar di outlet ini' },
              },
            },
          });
        }
        if (mode === '409') {
          throw new RakitApiError(409, {
            error: {
              code: 'VERSION_CONFLICT',
              message: 'Menu telah diubah oleh kasir lain.',
              details: { expected_version: 5, received_version: 4 },
            },
          });
        }
        onSuccess(values);
      };

      return (
        <RakitForm form={form} onSubmit={handleSubmit}>
          <FormField
            name="name"
            render={({ field, error }) => (
              <Input
                label="Nama Menu"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={error}
              />
            )}
          />
          <FormField
            name="price"
            render={({ field, error }) => (
              <CurrencyInput
                label="Harga"
                value={field.value}
                onChange={field.onChange}
                error={error}
              />
            )}
          />
          <FormSubmitButton>Simpan Menu</FormSubmitButton>
        </RakitForm>
      );
    }

    render(<MenuFormProbe />);

    // 1. Submit kosong -> Zod validation errors appear
    await user.click(screen.getByRole('button', { name: 'Simpan Menu' }));
    await waitFor(() => {
      expect(screen.getByText('Nama menu minimal 2 karakter')).toBeInTheDocument();
      expect(screen.getByText('Harga minimal Rp100')).toBeInTheDocument();
    });

    // 2. Isi valid -> submit kena 422 server field error
    await user.type(screen.getByLabelText('Nama Menu'), 'Mie Suit');
    const priceInput = screen.getByLabelText('Harga');
    await user.clear(priceInput);
    await user.type(priceInput, '12500');
    await user.click(screen.getByRole('button', { name: 'Simpan Menu' }));

    await waitFor(() => {
      expect(
        screen.getByText('Nama menu sudah terdaftar di outlet ini'),
      ).toBeInTheDocument();
    });

    // 3. Submit kena 409 VERSION_CONFLICT -> root alert banner tampil
    mode = '409';
    await user.click(screen.getByRole('button', { name: 'Simpan Menu' }));
    await waitFor(() => {
      expect(
        screen.getByText('Menu telah diubah oleh kasir lain.'),
      ).toBeInTheDocument();
    });

    // 4. Submit sukses
    mode = 'ok';
    await user.click(screen.getByRole('button', { name: 'Simpan Menu' }));
    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith({ name: 'Mie Suit', price: 12500 });
    });
  });
});

describe('v0.3 PrintSheet Thermal Receipt Helper', () => {
  it('renders 58mm/80mm thermal receipt layout and triggers window.print()', async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    function ReceiptProbe() {
      const { print } = useThermalPrint();
      return (
        <div>
          <Button onClick={print}>Cetak Struk</Button>
          <PrintSheet
            paperWidth="58mm"
            header={<strong>WARUNG BUDI</strong>}
            footer={<span>Terima kasih!</span>}
          >
            <ReceiptRow left="Antrean" right="A-042" bold />
            <ReceiptDivider />
            <ReceiptRow left="2x Mie Hompimpa Lv.3" right={formatRupiah(22000)} />
            <ReceiptRow left="PB1 10%" right={formatRupiah(2200)} />
            <ReceiptDivider />
            <ReceiptRow left="TOTAL" right={formatRupiah(24200)} bold />
          </PrintSheet>
        </div>
      );
    }

    const { container } = render(<ReceiptProbe />);
    const sheet = container.querySelector('[data-rakit-print-sheet="58mm"]');
    expect(sheet).toBeInTheDocument();
    expect(screen.getByText('WARUNG BUDI')).toBeInTheDocument();
    expect(screen.getByText('Rp24.200')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cetak Struk' }));
    expect(printSpy).toHaveBeenCalledTimes(1);
    printSpy.mockRestore();
  });
});
