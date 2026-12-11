import React from 'react';
import { cn } from '../../utils/cn';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--rakit-border)] bg-[var(--rakit-surface)] text-[var(--rakit-text)] shadow-xs',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1 p-5 pb-3', className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-base font-bold tracking-tight', className)} {...props} />;
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-xs text-[var(--rakit-text-muted)]', className)} {...props} />
  );
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 pt-2', className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-2 border-t border-[var(--rakit-border)] px-5 py-3.5',
        className,
      )}
      {...props}
    />
  );
}

export interface StatCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: string;
  delta?: string;
  deltaPositive?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

/** Kartu metrik ringkas untuk dashboard omzet & operasional harian. */
export function StatCard({
  title,
  value,
  subtitle,
  delta,
  deltaPositive = true,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--rakit-text-muted)]">{title}</p>
          <p className="mt-1.5 text-2xl font-extrabold tracking-tight tabular-nums text-[var(--rakit-text)]">
            {value}
          </p>
        </div>
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rakit-surface-muted)] text-[var(--rakit-accent)]">
            {icon}
          </div>
        )}
      </div>
      {(delta || subtitle) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {delta && (
            <span
              className={cn(
                'font-semibold',
                deltaPositive ? 'text-[var(--rakit-success)]' : 'text-[var(--rakit-danger)]',
              )}
            >
              {delta}
            </span>
          )}
          {subtitle && <span className="text-[var(--rakit-text-muted)]">{subtitle}</span>}
        </div>
      )}
    </Card>
  );
}
