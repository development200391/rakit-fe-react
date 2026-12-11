import { useEffect, useState } from 'react';

/**
 * Menunda perubahan nilai selama `delayMs` milidetik (untuk input pencarian `FilterBar`).
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
