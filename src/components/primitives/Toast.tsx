import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastRecord extends Required<Pick<ToastInput, 'title' | 'variant'>> {
  id: string;
  description?: string;
}

interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100',
  error: 'border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100',
  info: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100',
};

const VARIANT_ICON: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />,
  error: <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />,
  warning: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />,
  info: <Info className="h-5 w-5 shrink-0 text-blue-600" />,
};

export interface ToastProviderProps {
  children: React.ReactNode;
  /** Kelas tambahan untuk wadah toast (misal mengubah posisi), digabung via `cn()`. */
  viewportClassName?: string;
}

/**
 * Wadah toast: di layar sempit membentang selebar layar dengan margin 1rem (tidak terpotong),
 * mulai `sm` menempel kanan atas dengan lebar maksimal `max-w-sm`. Menghormati *safe area* (notch).
 */
const VIEWPORT_CLASS =
  'pointer-events-none fixed left-4 right-4 top-[max(1rem,env(safe-area-inset-top))] z-[60] flex flex-col gap-2 sm:left-auto sm:w-full sm:max-w-sm';

export function ToastProvider({ children, viewportClassName }: ToastProviderProps) {
  const [items, setItems] = useState<ToastRecord[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const record: ToastRecord = {
        id,
        title: input.title,
        description: input.description,
        variant: input.variant ?? 'info',
      };
      setItems((prev) => [...prev, record]);

      const duration = input.durationMs ?? 4000;
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="region"
        aria-label="Notifikasi"
        aria-live="polite"
        className={cn(VIEWPORT_CLASS, viewportClassName)}
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg',
              VARIANT_STYLES[item.variant],
            )}
          >
            {VARIANT_ICON[item.variant]}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs opacity-90">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => dismiss(item.id)}
              className="rounded p-1 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus dipanggil di dalam <ToastProvider>');
  }
  return ctx;
}
