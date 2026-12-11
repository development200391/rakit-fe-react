import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '../../types/protocol';
import { cn } from '../../utils/cn';
import { Button } from '../primitives/Button';

export interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ pagination, onPageChange, className }: PaginationProps) {
  const { page, limit, total, total_pages } = pagination;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);
  const canPrev = page > 1;
  const canNext = total_pages > 0 && page < total_pages;

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 px-1 py-2 text-xs text-[var(--rakit-text-muted)]',
        className,
      )}
    >
      <span className="tabular-nums">
        Menampilkan <strong className="text-[var(--rakit-text)]">{start}–{end}</strong> dari{' '}
        <strong className="text-[var(--rakit-text)]">{total}</strong> data
      </span>

      <div className="flex items-center gap-2">
        <span className="tabular-nums">
          Hal {total_pages === 0 ? 0 : page} / {total_pages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
