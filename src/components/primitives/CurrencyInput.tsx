import React from 'react';
import { Input, type InputProps } from './Input';

export interface CurrencyInputProps
  extends Omit<InputProps, 'value' | 'onChange' | 'type' | 'inputMode'> {
  /** Nilai integer Rupiah bersih (`BIGINT` kompatibel dengan `rakit_be_rust::Money`). */
  value: number;
  onChange: (value: number) => void;
  /** Prefix mata uang (default `"Rp"`). */
  currencySymbol?: string;
}

function formatDigits(val: number): string {
  const safe = Number.isFinite(val) ? Math.max(0, Math.trunc(val)) : 0;
  if (safe === 0) return '0';
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Input nominal Rupiah yang menampilkan pemisah ribuan (`15.000`) namun selalu
 * mengeluarkan nilai `number` integer bersih (anti floating-point) untuk backend Rust `Money(i64)`.
 */
export const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onChange, currencySymbol = 'Rp', ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const digitsOnly = e.target.value.replace(/[^\d]/g, '');
      const parsed = digitsOnly === '' ? 0 : Number.parseInt(digitsOnly, 10);
      onChange(Number.isSafeInteger(parsed) ? parsed : 0);
    };

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        value={formatDigits(value)}
        onChange={handleChange}
        leftSlot={<span className="text-xs font-semibold">{currencySymbol}</span>}
        className="tabular-nums"
        {...props}
      />
    );
  },
);
CurrencyInput.displayName = 'CurrencyInput';
