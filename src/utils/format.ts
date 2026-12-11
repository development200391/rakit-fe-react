/**
 * Format angka integer Rupiah (`BIGINT` dari `rakit_be_rust::Money`) menjadi string Indonesia.
 * Contoh: `15000` -> `"Rp15.000"`, `-5000` -> `"-Rp5.000"`.
 */
export function formatRupiah(amount: number, opts?: { withSpace?: boolean }): string {
  const safe = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  const negative = safe < 0;
  const formatted = Math.abs(safe)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const prefix = opts?.withSpace ? 'Rp ' : 'Rp';
  return negative ? `-${prefix}${formatted}` : `${prefix}${formatted}`;
}

/**
 * Format angka dengan pemisah ribuan titik (`1250000` -> `"1.250.000"`).
 */
export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('id-ID').format(safe);
}

export type IndonesiaTimezone = 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura';

/**
 * Format ISO timestamp menjadi tanggal & jam lokal Indonesia (default WIB / `Asia/Jakarta`).
 */
export function formatDateTime(
  input: string | Date,
  opts?: { timeZone?: IndonesiaTimezone; includeTime?: boolean },
): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '-';

  const timeZone = opts?.timeZone ?? 'Asia/Jakarta';
  const includeTime = opts?.includeTime ?? true;

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    timeZone,
  }).format(date);
}
