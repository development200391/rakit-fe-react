import React from 'react';
import { cn } from '../../utils/cn';

export interface TabItem {
  value: string;
  label: string;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
  variant?: 'pill' | 'underline';
  className?: string;
}

/**
 * Navigasi tab responsif (dapat di-scroll horizontal di mobile—cocok untuk kategori menu
 * maupun tab status pesanan di Kasir/KDS).
 */
export function Tabs({
  items,
  value,
  onChange,
  variant = 'pill',
  className,
}: TabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-1.5 overflow-x-auto',
        variant === 'underline' && 'border-b border-[var(--rakit-border)] gap-4',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={item.disabled}
            onClick={() => onChange(item.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50',
              variant === 'pill'
                ? cn(
                    'rounded-full px-4 py-2',
                    active
                      ? 'bg-[var(--rakit-accent)] text-[var(--rakit-accent-fg)] shadow-xs'
                      : 'bg-[var(--rakit-surface-muted)] text-[var(--rakit-text-muted)] hover:text-[var(--rakit-text)]',
                  )
                : cn(
                    'border-b-2 pb-2.5 pt-1',
                    active
                      ? 'border-[var(--rakit-accent)] text-[var(--rakit-text)]'
                      : 'border-transparent text-[var(--rakit-text-muted)] hover:text-[var(--rakit-text)]',
                  ),
            )}
          >
            <span>{item.label}</span>
            {item.badge}
          </button>
        );
      })}
    </div>
  );
}
