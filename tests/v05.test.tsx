import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PageHeader, PrintPortal, printWhenImagesReady } from '../src';

describe('PrintPortal multi-page print area (v0.5)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders as a direct child of <body> with page rules that hide the rest of the app', () => {
    render(
      <div id="app">
        <PrintPortal pageSize="A4 landscape" pageMargin="8mm">
          <p>Kartu QR Meja 01</p>
        </PrintPortal>
      </div>,
    );

    const area = screen.getByText('Kartu QR Meja 01').parentElement as HTMLElement;
    expect(area).toHaveAttribute('data-rakit-print-portal');
    expect(area.parentElement).toBe(document.body);
    expect(document.getElementById('app')).not.toContainElement(area);
    const css = area.querySelector('style')?.textContent ?? '';
    expect(css).toContain('@page { size: A4 landscape; margin: 8mm; }');
    expect(css).toContain('body > *:not(.rakit-print-portal) { display: none !important; }');
  });

  it('strips characters that could break out of the @page block', () => {
    render(
      <PrintPortal pageSize="A4; } body { color: red">
        <p>X</p>
      </PrintPortal>,
    );
    const css = document.querySelector('[data-rakit-print-portal] style')?.textContent ?? '';
    // The payload stays an (invalid) value inside the single @page declaration block.
    expect(css).toContain('@page { size: A4  body  color: red; margin: 10mm; }');
    expect(css.match(/\}/g)).toHaveLength(7); // exactly the braces of the template itself
  });

  it('waits for images inside the print area before opening the print dialog', async () => {
    const order: string[] = [];
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      order.push('print');
    });
    let release: () => void = () => {};
    const decode = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = () => {
            order.push('decoded');
            resolve();
          };
        }),
    );
    Object.defineProperty(HTMLImageElement.prototype, 'decode', { configurable: true, value: decode });

    render(
      <PrintPortal>
        <img alt="QR Meja 01" src="data:image/svg+xml;base64,PHN2Zy8+" />
      </PrintPortal>,
    );
    const pending = printWhenImagesReady();
    await Promise.resolve();
    expect(print).not.toHaveBeenCalled();
    release();
    await pending;
    expect(decode).toHaveBeenCalledTimes(1);
    expect(order).toEqual(['decoded', 'print']);

    delete (HTMLImageElement.prototype as { decode?: unknown }).decode;
  });
});

describe('PageHeader on narrow screens (v0.5)', () => {
  it('lets the actions wrap within the page width', () => {
    render(<PageHeader title="Meja & QR" actions={<button type="button">Cetak Semua QR</button>} />);
    const actions = screen.getByRole('button', { name: 'Cetak Semua QR' }).parentElement;
    expect(actions).toHaveClass('max-w-full', 'flex-wrap');
  });
});
