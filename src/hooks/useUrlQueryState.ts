import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_LIST_QUERY,
  type ListQueryState,
  parseListQuery,
  serializeListQuery,
} from '../types/protocol';

/**
 * Menyinkronkan `ListQueryState` (`FilterBar` + `DataGrid`) dengan URL query string browser
 * sehingga filter/halaman tetap bertahan saat halaman di-refresh atau link dibagikan.
 */
export function useUrlQueryState(
  defaults: Partial<ListQueryState> = {},
): [ListQueryState, (next: ListQueryState) => void] {
  const [query, setQueryInternal] = useState<ListQueryState>(() => {
    const base: ListQueryState = { ...DEFAULT_LIST_QUERY, ...defaults };
    if (typeof window === 'undefined' || !window.location.search) {
      return base;
    }
    const parsed = parseListQuery(window.location.search);
    return { ...base, ...parsed };
  });

  const setQuery = useCallback((next: ListQueryState) => {
    setQueryInternal(next);
    if (typeof window !== 'undefined') {
      const qs = serializeListQuery(next).toString();
      const targetUrl = qs
        ? `${window.location.pathname}?${qs}${window.location.hash}`
        : `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState(null, '', targetUrl);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setQueryInternal(parseListQuery(window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return [query, setQuery];
}
