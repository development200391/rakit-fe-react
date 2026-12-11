import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  size?: SpinnerSize;
  /** Label untuk pembaca layar (default `Memuat`). */
  label?: string;
  className?: string;
}

const SIZE_CLASS: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10',
};

/** Indikator memuat berputar dengan warna aksen tema (`--rakit-accent`). */
export function Spinner({ size = 'md', label = 'Memuat', className }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('inline-flex items-center justify-center text-[var(--rakit-accent)]', className)}
    >
      <Loader2 aria-hidden className={cn('animate-spin', SIZE_CLASS[size])} />
    </span>
  );
}
