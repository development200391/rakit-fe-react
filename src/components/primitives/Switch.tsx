import { useId } from 'react';
import * as RadixSwitch from '@radix-ui/react-switch';
import { cn } from '../../utils/cn';

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Toggle cepat berbasis Radix UI Switch (ideal untuk toggle stok menu & buka/tutup outlet).
 */
export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
  className,
}: SwitchProps) {
  const id = useId();

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <RadixSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className="peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-[var(--rakit-border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rakit-accent)] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-[var(--rakit-accent)]"
      >
        <RadixSwitch.Thumb className="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
      </RadixSwitch.Root>
      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <label
              htmlFor={id}
              className="cursor-pointer text-sm font-medium text-[var(--rakit-text)]"
            >
              {label}
            </label>
          )}
          {description && (
            <span className="text-xs text-[var(--rakit-text-muted)]">{description}</span>
          )}
        </div>
      )}
    </div>
  );
}
