import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** `'modal'` untuk dialog tengah desktop, `'sheet'` untuk BottomSheet mobile / Drawer. */
  variant?: 'modal' | 'sheet';
  className?: string;
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  variant = 'modal',
  className,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px]" />
        <Dialog.Content
          className={cn(
            'fixed z-50 flex flex-col border border-[var(--rakit-border)] bg-[var(--rakit-surface)] text-[var(--rakit-text)] shadow-2xl focus:outline-none',
            variant === 'sheet'
              ? 'inset-x-0 bottom-0 max-h-[88vh] rounded-t-2xl p-5 sm:inset-x-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl'
              : 'left-1/2 top-1/2 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6',
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 pb-3">
            <div>
              <Dialog.Title className="text-lg font-bold tracking-tight">
                {title}
              </Dialog.Title>
              {description && (
                <Dialog.Description className="mt-1 text-sm text-[var(--rakit-text-muted)]">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Tutup"
              className="rounded-lg p-1.5 text-[var(--rakit-text-muted)] hover:bg-[var(--rakit-surface-muted)] hover:text-[var(--rakit-text)]"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>

          <div className="overflow-y-auto py-2">{children}</div>

          {footer && (
            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--rakit-border)] pt-4">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
