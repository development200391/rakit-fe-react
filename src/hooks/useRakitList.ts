import { useCallback, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { RakitClient } from '../client/createRakitClient';
import {
  DEFAULT_LIST_QUERY,
  type FilterItem,
  type ListQueryState,
  type PaginatedResponse,
  type PaginationMeta,
  type SortItem,
} from '../types/protocol';

export interface UseRakitListOptions {
  client: RakitClient;
  queryKey: readonly unknown[];
  endpoint: string;
  initialQuery?: Partial<ListQueryState>;
  enabled?: boolean;
  staleTime?: number;
}

/**
 * Adapter TanStack Query v5 yang menghubungkan `FilterBar` + `DataGrid` + `createRakitClient.list`.
 * Menyediakan caching, `keepPreviousData` (anti-flicker saat ganti halaman), dan invalidasi mudah pasca-mutasi.
 */
export function useRakitList<T>({
  client,
  queryKey,
  endpoint,
  initialQuery,
  enabled = true,
  staleTime = 15_000,
}: UseRakitListOptions) {
  const [query, setQueryState] = useState<ListQueryState>({
    ...DEFAULT_LIST_QUERY,
    ...initialQuery,
  });

  const setQuery = useCallback(
    (updater: Partial<ListQueryState> | ((prev: ListQueryState) => ListQueryState)) => {
      setQueryState((prev) =>
        typeof updater === 'function' ? updater(prev) : { ...prev, ...updater },
      );
    },
    [],
  );

  const setPage = useCallback((page: number) => {
    setQueryState((prev) => ({ ...prev, page: Math.max(1, page) }));
  }, []);

  const setLimit = useCallback((limit: number) => {
    setQueryState((prev) => ({ ...prev, page: 1, limit }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setQueryState((prev) => ({
      ...prev,
      page: 1,
      search: search.trim() || undefined,
    }));
  }, []);

  const setSort = useCallback((sort: SortItem[]) => {
    setQueryState((prev) => ({ ...prev, page: 1, sort }));
  }, []);

  const setFilters = useCallback((filters: FilterItem[]) => {
    setQueryState((prev) => ({ ...prev, page: 1, filters }));
  }, []);

  const reset = useCallback(() => {
    setQueryState({ ...DEFAULT_LIST_QUERY, ...initialQuery });
  }, [initialQuery]);

  const result = useQuery<PaginatedResponse<T>>({
    queryKey: [...queryKey, query],
    queryFn: ({ signal }) => client.list<T>(endpoint, query, { signal }),
    placeholderData: keepPreviousData,
    enabled,
    staleTime,
  });

  const data: T[] = result.data?.data ?? [];
  const pagination: PaginationMeta = result.data?.pagination ?? {
    page: query.page,
    limit: query.limit,
    total: 0,
    total_pages: 0,
    next_cursor: null,
  };

  return {
    ...result,
    data,
    pagination,
    query,
    setQuery,
    setPage,
    setLimit,
    setSearch,
    setSort,
    setFilters,
    reset,
  };
}
