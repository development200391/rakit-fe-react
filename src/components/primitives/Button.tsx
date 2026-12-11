import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rakit-accent)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 rounded-[var(--rakit-radius)]',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--rakit-accent)] text-[var(--rakit-accent-fg)] hover:bg-[var(--rakit-accent-hover)] shadow-xs',
        secondary:
          'bg-[var(--rakit-primary)] text-[var(--rakit-primary-fg)] hover:opacity-90',
        outline:
          'border border-[var(--rakit-border)] bg-[var(--rakit-surface)] text-[var(--rakit-text)] hover:bg-[var(--rakit-surface-muted)]',
        ghost:
          'bg-transparent text-[var(--rakit-text)] hover:bg-[var(--rakit-surface-muted)]',
        danger:
          'bg-[var(--rakit-danger)] text-white hover:bg-[var(--rakit-danger-hover)]',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  },
);
Button.displayName = 'Button';

export { buttonVariants };
