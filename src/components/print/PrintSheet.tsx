import React, { useCallback } from 'react';
import { cn } from '../../utils/cn';

export type ThermalPaperWidth = '58mm' | '80mm';

export interface PrintSheetProps {
  /** Lebar kertas printer thermal standar Indonesia (`58mm` atau `80mm`). */
  paperWidth?: ThermalPaperWidth;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Helper cetak struk printer thermal (`58mm` / `80mm`) berbasis `@media print`.
 * Saat dicetak lewat browser Kasir/Dapur, seluruh chrome aplikasi otomatis tersembunyi
 * dan hanya struk monospasi hitam-putih tajam yang tercetak.
 */
export function PrintSheet({
  paperWidth = '58mm',
  header,
  footer,
  children,
  className,
}: PrintSheetProps) {
  const widthStyle = paperWidth === '80mm' ? '80mm' : '58mm';

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: ${widthStyle} auto;
            margin: 0;
          }
          body * {
            visibility: hidden !important;
          }
          .rakit-print-sheet,
          .rakit-print-sheet * {
            visibility: visible !important;
          }
          .rakit-print-sheet {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: ${widthStyle} !important;
            margin: 0 !important;
            padding: 3mm !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
        }
      `}</style>
      <div
        data-rakit-print-sheet={paperWidth}
        style={{ width: widthStyle }}
        className={cn(
          'rakit-print-sheet mx-auto rounded-lg border border-dashed border-[var(--rakit-border)] bg-white p-3 font-mono text-[11px] leading-snug text-black shadow-xs',
          className,
        )}
      >
        {header && <div className="mb-2 text-center">{header}</div>}
        <div>{children}</div>
        {footer && <div className="mt-2 text-center text-[10px]">{footer}</div>}
      </div>
    </>
  );
}

/** Garis pemisah putus-putus khas struk thermal. */
export function ReceiptDivider({ className }: { className?: string }) {
  return (
    <hr
      className={cn('my-1.5 border-0 border-t border-dashed border-black/60', className)}
    />
  );
}

/** Baris key-value sejajar kiri-kanan dengan `tabular-nums` untuk item & total struk. */
export function ReceiptRow({
  left,
  right,
  bold = false,
  className,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  bold?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-2 tabular-nums',
        bold && 'font-bold text-[12px]',
        className,
      )}
    >
      <span className="min-w-0 break-words">{left}</span>
      <span className="shrink-0 text-right">{right}</span>
    </div>
  );
}

/** Hook pemicu cetak struk thermal (`window.print()`). */
export function useThermalPrint() {
  const print = useCallback(() => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  }, []);

  return { print };
}
