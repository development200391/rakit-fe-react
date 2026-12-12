import React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';

export interface PrintPortalProps {
  /** Isi yang hanya muncul saat dicetak (tersembunyi di layar). */
  children: React.ReactNode;
  /** Nilai CSS `@page size`, misal `A4`, `A4 landscape`, `A5`. Default `A4`. */
  pageSize?: string;
  /** Margin halaman cetak. Default `10mm`. */
  pageMargin?: string;
  className?: string;
}

/** Nilai `@page` berasal dari kode aplikasi; karakter yang bisa menutup blok CSS tetap dibuang. */
const cssValue = (value: string) => value.replace(/[{}<>;]/g, '').trim();

/**
 * Area cetak dokumen multi-halaman (kartu QR meja, label, laporan) berbasis `@media print`.
 *
 * Dirender lewat portal sebagai anak langsung `<body>`: tersembunyi di layar, dan saat dicetak
 * semua anak `<body>` lain (aplikasi, dialog) disembunyikan dengan `display: none` sehingga isi
 * yang panjang mengalir normal ke halaman berikutnya. Berbeda dengan `PrintSheet` (struk thermal
 * satu lembar). Pasang satu area cetak saja dalam satu waktu.
 */
export function PrintPortal({ children, pageSize = 'A4', pageMargin = '10mm', className }: PrintPortalProps) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div data-rakit-print-portal="" className={cn('rakit-print-portal bg-white text-black', className)}>
      <style>{`
        @media screen {
          .rakit-print-portal { display: none !important; }
        }
        @media print {
          @page { size: ${cssValue(pageSize)}; margin: ${cssValue(pageMargin)}; }
          html, body { background: #ffffff !important; }
          body > *:not(.rakit-print-portal) { display: none !important; }
          .rakit-print-portal {
            display: block !important;
            background: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
      {children}
    </div>,
    document.body,
  );
}

/**
 * Menunggu semua gambar di dalam area cetak selesai dimuat lalu membuka dialog cetak browser,
 * agar QR/logo tidak tercetak kosong. Gambar yang gagal dimuat tidak menghalangi pencetakan.
 */
export async function printWhenImagesReady(root: ParentNode = document): Promise<void> {
  if (typeof window === 'undefined' || typeof window.print !== 'function') return;
  const images = Array.from(root.querySelectorAll<HTMLImageElement>('.rakit-print-portal img'));
  await Promise.all(
    images.map((img) => {
      if (typeof img.decode === 'function') return img.decode().catch(() => undefined);
      if (img.complete) return undefined;
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      });
    }),
  );
  window.print();
}
