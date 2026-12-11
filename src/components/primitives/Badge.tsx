import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight',
  {
    variants: {
      variant: {
        neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        accent: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300',
        success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
        warning: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
        danger: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
        info: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

const STATUS_PRESETS: Record<
  string,
  { label: string; variant: VariantProps<typeof badgeVariants>['variant'] }
> = {
  pending_payment: { label: 'Menunggu Bayar', variant: 'warning' },
  awaiting_cashier: { label: 'Bayar di Kasir', variant: 'warning' },
  queued: { label: 'Antre', variant: 'info' },
  preparing: { label: 'Dimasak', variant: 'accent' },
  ready: { label: 'Siap Saji', variant: 'success' },
  completed: { label: 'Selesai', variant: 'neutral' },
  cancelled: { label: 'Dibatalkan', variant: 'danger' },
  expired: { label: 'Kedaluwarsa', variant: 'danger' },
  active: { label: 'Aktif', variant: 'success' },
  grace_period: { label: 'Masa Tenggang', variant: 'warning' },
  suspended: { label: 'Dinonaktifkan', variant: 'danger' },
};

export interface StatusPillProps {
  status: string;
  label?: string;
  className?: string;
}

/** Label status terstandar untuk order state machine & status langganan SaaS. */
export function StatusPill({ status, label, className }: StatusPillProps) {
  const preset = STATUS_PRESETS[status.toLowerCase()] ?? {
    label: status,
    variant: 'neutral' as const,
  };

  return (
    <Badge variant={preset.variant} className={className}>
      {label ?? preset.label}
    </Badge>
  );
}
