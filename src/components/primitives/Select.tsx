import { useId } from 'react';
import * as RadixSelect from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function Select({
  label,
  placeholder = 'Pilih opsi...',
  value,
  onValueChange,
  options,
  error,
  disabled,
  className,
}: SelectProps) {
  const id = useId();

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[var(--rakit-text)]">
          {label}
        </label>
      )}
      <RadixSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
        <RadixSelect.Trigger
          id={id}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            'inline-flex h-10 w-full items-center justify-between gap-2 rounded-[var(--rakit-radius)] border bg-[var(--rakit-surface)] px-3 text-sm text-[var(--rakit-text)] focus:outline-none focus:ring-2 focus:ring-[var(--rakit-accent)] disabled:cursor-not-allowed disabled:opacity-50',
            error ? 'border-[var(--rakit-danger)]' : 'border-[var(--rakit-border)]',
          )}
        >
          <RadixSelect.Value placeholder={placeholder} />
          <RadixSelect.Icon>
            <ChevronDown className="h-4 w-4 text-[var(--rakit-text-muted)]" />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>

        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            sideOffset={4}
            className="z-50 max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--rakit-radius)] border border-[var(--rakit-border)] bg-[var(--rakit-surface)] p-1 shadow-lg"
          >
            <RadixSelect.Viewport>
              {options.map((opt) => (
                <RadixSelect.Item
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className="relative flex cursor-pointer select-none items-center rounded-md py-2 pl-8 pr-3 text-sm text-[var(--rakit-text)] outline-none data-[highlighted]:bg-[var(--rakit-surface-muted)] data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                >
                  <RadixSelect.ItemIndicator className="absolute left-2 inline-flex items-center">
                    <Check className="h-4 w-4 text-[var(--rakit-accent)]" />
                  </RadixSelect.ItemIndicator>
                  <RadixSelect.ItemText>{opt.label}</RadixSelect.ItemText>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--rakit-danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
