import React, { useId } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      helperText,
      error,
      leftSlot,
      rightSlot,
      className,
      wrapperClassName,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[var(--rakit-text)]"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            'flex items-center gap-2 rounded-[var(--rakit-radius)] border bg-[var(--rakit-surface)] px-3 h-10 transition-colors focus-within:ring-2 focus-within:ring-[var(--rakit-accent)]',
            error
              ? 'border-[var(--rakit-danger)]'
              : 'border-[var(--rakit-border)]',
          )}
        >
          {leftSlot && (
            <span className="text-[var(--rakit-text-muted)] shrink-0">{leftSlot}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              'w-full bg-transparent text-sm text-[var(--rakit-text)] placeholder:text-[var(--rakit-text-muted)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
              className,
            )}
            {...props}
          />
          {rightSlot && (
            <span className="text-[var(--rakit-text-muted)] shrink-0">{rightSlot}</span>
          )}
        </div>
        {error ? (
          <p role="alert" className="text-xs font-medium text-[var(--rakit-danger)]">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-[var(--rakit-text-muted)]">{helperText}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  wrapperClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ id, label, helperText, error, className, wrapperClassName, ...props }, ref) => {
    const autoId = useId();
    const textareaId = id ?? autoId;

    return (
      <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="text-sm font-medium text-[var(--rakit-text)]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            'min-h-[84px] w-full rounded-[var(--rakit-radius)] border bg-[var(--rakit-surface)] px-3 py-2 text-sm text-[var(--rakit-text)] placeholder:text-[var(--rakit-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--rakit-accent)] disabled:cursor-not-allowed disabled:opacity-50',
            error
              ? 'border-[var(--rakit-danger)]'
              : 'border-[var(--rakit-border)]',
            className,
          )}
          {...props}
        />
        {error ? (
          <p role="alert" className="text-xs font-medium text-[var(--rakit-danger)]">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-[var(--rakit-text-muted)]">{helperText}</p>
        ) : null}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';
