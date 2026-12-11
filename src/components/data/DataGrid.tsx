import React from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { ListQueryState, PaginationMeta, SortItem } from '../../types/protocol';
import { cn } from '../../utils/cn';
import { EmptyState } from './EmptyState';
import { Pagination } from './Pagination';
import { Skeleton } from './Skeleton';

export interface DataGridProps<T> {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  pagination?: PaginationMeta;
  loading?: boolean;
  query?: ListQueryState;
  onQueryChange?: (next: ListQueryState) => void;
  /** Opsional renderer kartu untuk layar mobile sempit. */
  renderMobileCard?: (row: T, index: number) => React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  skeletonRows?: number;
  className?: string;
}

function nextSortFor(current: SortItem[], field: string): SortItem[] {
  const existing = current.find((s) => s.field === field);
  if (!existing) {
    return [{ field, direction: 'asc' }];
  }
  if (existing.direction === 'asc') {
    return [{ field, direction: 'desc' }];
  }
  return [];
}

/**
 * Komponen `DataGrid` terstandar berbasis `@tanstack/react-table` (strictly *controlled*).
 * Sinkron 1:1 dengan `useRakitList` & `PaginatedResponse<T>` dari `rakit_be_rust`.
 */
export function DataGrid<T>({
  data,
  columns,
  pagination,
  loading = false,
  query,
  onQueryChange,
  renderMobileCard,
  emptyTitle,
  emptyDescription,
  skeletonRows = 5,
  className,
}: DataGridProps<T>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  const handleSortClick = (columnId: string, enableSorting: boolean) => {
    if (!enableSorting || !query || !onQueryChange) return;
    onQueryChange({
      ...query,
      page: 1,
      sort: nextSortFor(query.sort, columnId),
    });
  };

  const getSortDirection = (columnId: string): 'asc' | 'desc' | null => {
    const found = query?.sort.find((s) => s.field === columnId);
    return found ? found.direction : null;
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {/* Mobile card view fallback jika disediakan */}
      {renderMobileCard && (
        <div className="flex flex-col gap-2.5 sm:hidden">
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full rounded-xl" />
            ))
          ) : data.length === 0 ? (
            <EmptyState title={emptyTitle} description={emptyDescription} />
          ) : (
            data.map((row, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--rakit-border)] bg-[var(--rakit-surface)] p-4"
              >
                {renderMobileCard(row, idx)}
              </div>
            ))
          )}
        </div>
      )}

      {/* Desktop / Tablet Data Table */}
      <div
        className={cn(
          'overflow-x-auto rounded-xl border border-[var(--rakit-border)] bg-[var(--rakit-surface)]',
          renderMobileCard && 'hidden sm:block',
        )}
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-[var(--rakit-border)] bg-[var(--rakit-surface-muted)] text-xs font-semibold uppercase tracking-wider text-[var(--rakit-text-muted)]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => {
                  const sortable =
                    header.column.columnDef.enableSorting !== false &&
                    Boolean(query && onQueryChange);
                  const dir = getSortDirection(header.column.id);
                  return (
                    <th key={header.id} className="px-4 py-3 whitespace-nowrap">
                      {header.isPlaceholder ? null : sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSortClick(header.column.id, true)}
                          className="inline-flex items-center gap-1.5 font-semibold uppercase hover:text-[var(--rakit-text)] cursor-pointer"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {dir === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[var(--rakit-accent)]" />
                          ) : dir === 'desc' ? (
                            <ArrowDown className="h-3.5 w-3.5 text-[var(--rakit-accent)]" />
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-[var(--rakit-border)] text-[var(--rakit-text)]">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, rIdx) => (
                <tr key={rIdx}>
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="px-4 py-3.5">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-6">
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    className="border-0 py-6"
                  />
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[var(--rakit-surface-muted)]/60"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3.5 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && query && onQueryChange && (
        <Pagination
          pagination={pagination}
          onPageChange={(page) => onQueryChange({ ...query, page })}
        />
      )}
    </div>
  );
}

export type { ColumnDef };
