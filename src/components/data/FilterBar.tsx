import { useEffect, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import type { FilterItem, ListQueryState } from '../../types/protocol';
import { cn } from '../../utils/cn';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';
import { Input } from '../primitives/Input';
import type { SelectOption } from '../primitives/Select';

export type FilterFieldConfig =
  | {
      type: 'select';
      field: string;
      label: string;
      options: SelectOption[];
      placeholder?: string;
    }
  | {
      type: 'multi-select';
      field: string;
      label: string;
      options: SelectOption[];
    }
  | {
      type: 'date-range';
      field: string;
      label: string;
    };

export interface FilterBarProps {
  value: ListQueryState;
  onChange: (next: ListQueryState) => void;
  filters?: FilterFieldConfig[];
  searchPlaceholder?: string;
  debounceMs?: number;
  className?: string;
}

/**
 * Komponen `FilterBar` standar `Rakit Protocol v1`:
 * - Search input dengan debounce otomatis,
 * - Filter dropdown (`eq`), multi-select (`in`), & rentang tanggal (`gte`/`lte`),
 * - Active filter chips yang bisa dihapus satu per satu + tombol Reset Filter.
 */
export function FilterBar({
  value,
  onChange,
  filters = [],
  searchPlaceholder = 'Cari data...',
  debounceMs = 300,
  className,
}: FilterBarProps) {
  const [searchDraft, setSearchDraft] = useState(value.search ?? '');
  const debouncedSearch = useDebounce(searchDraft, debounceMs);

  // Sinkronkan draft bila value.search di-reset dari luar
  useEffect(() => {
    setSearchDraft(value.search ?? '');
  }, [value.search]);

  // Terapkan debounced search ke query
  useEffect(() => {
    const normalized = debouncedSearch.trim() || undefined;
    if (normalized !== (value.search || undefined)) {
      onChange({ ...value, page: 1, search: normalized });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const getFilterValue = (field: string, op: FilterItem['op']): FilterItem | undefined =>
    value.filters.find((f) => f.field === field && f.op === op);

  const upsertFilter = (field: string, op: FilterItem['op'], nextVal: string | string[]) => {
    const rest = value.filters.filter((f) => !(f.field === field && f.op === op));
    const isEmpty = Array.isArray(nextVal) ? nextVal.length === 0 : nextVal.trim() === '';
    const nextFilters = isEmpty ? rest : [...rest, { field, op, value: nextVal }];
    onChange({ ...value, page: 1, filters: nextFilters });
  };

  const toggleMultiOption = (field: string, optVal: string) => {
    const current = getFilterValue(field, 'in');
    const arr = Array.isArray(current?.value) ? current.value : [];
    const next = arr.includes(optVal)
      ? arr.filter((v) => v !== optVal)
      : [...arr, optVal];
    upsertFilter(field, 'in', next);
  };

  const removeFilter = (target: FilterItem) => {
    onChange({
      ...value,
      page: 1,
      filters: value.filters.filter(
        (f) => !(f.field === target.field && f.op === target.op),
      ),
    });
  };

  const hasActive = Boolean(value.search) || value.filters.length > 0;

  const handleReset = () => {
    setSearchDraft('');
    onChange({ ...value, page: 1, search: undefined, filters: [] });
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-end gap-3">
        <Input
          aria-label="Pencarian"
          placeholder={searchPlaceholder}
          value={searchDraft}
          onChange={(e) => setSearchDraft(e.target.value)}
          leftSlot={<Search className="h-4 w-4" />}
          wrapperClassName="min-w-[220px] flex-1"
        />

        {filters.map((cfg) => {
          if (cfg.type === 'select') {
            const current = getFilterValue(cfg.field, 'eq');
            const selected = typeof current?.value === 'string' ? current.value : '';
            return (
              <div key={cfg.field} className="flex flex-col gap-1">
                <label
                  htmlFor={`filter-${cfg.field}`}
                  className="text-xs font-medium text-[var(--rakit-text-muted)]"
                >
                  {cfg.label}
                </label>
                <select
                  id={`filter-${cfg.field}`}
                  aria-label={cfg.label}
                  value={selected}
                  onChange={(e) => upsertFilter(cfg.field, 'eq', e.target.value)}
                  className="h-10 rounded-[var(--rakit-radius)] border border-[var(--rakit-border)] bg-[var(--rakit-surface)] px-3 text-sm text-[var(--rakit-text)] focus:outline-none focus:ring-2 focus:ring-[var(--rakit-accent)]"
                >
                  <option value="">{cfg.placeholder ?? `Semua ${cfg.label}`}</option>
                  {cfg.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          if (cfg.type === 'multi-select') {
            const current = getFilterValue(cfg.field, 'in');
            const selectedArr = Array.isArray(current?.value) ? current.value : [];
            return (
              <div key={cfg.field} className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[var(--rakit-text-muted)]">
                  {cfg.label}
                </span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={cfg.label}>
                  {cfg.options.map((opt) => {
                    const active = selectedArr.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleMultiOption(cfg.field, opt.value)}
                        className={cn(
                          'h-9 rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer',
                          active
                            ? 'border-[var(--rakit-accent)] bg-[var(--rakit-accent)] text-white'
                            : 'border-[var(--rakit-border)] bg-[var(--rakit-surface)] text-[var(--rakit-text)] hover:bg-[var(--rakit-surface-muted)]',
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          // date-range (gte & lte)
          const gteVal = getFilterValue(cfg.field, 'gte')?.value;
          const lteVal = getFilterValue(cfg.field, 'lte')?.value;
          return (
            <div key={cfg.field} className="flex flex-wrap items-end gap-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`filter-${cfg.field}-gte`}
                  className="text-xs font-medium text-[var(--rakit-text-muted)]"
                >
                  {cfg.label} Dari
                </label>
                <input
                  id={`filter-${cfg.field}-gte`}
                  type="date"
                  value={typeof gteVal === 'string' ? gteVal : ''}
                  onChange={(e) => upsertFilter(cfg.field, 'gte', e.target.value)}
                  className="h-10 rounded-[var(--rakit-radius)] border border-[var(--rakit-border)] bg-[var(--rakit-surface)] px-2.5 text-sm text-[var(--rakit-text)]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`filter-${cfg.field}-lte`}
                  className="text-xs font-medium text-[var(--rakit-text-muted)]"
                >
                  Sampai
                </label>
                <input
                  id={`filter-${cfg.field}-lte`}
                  type="date"
                  value={typeof lteVal === 'string' ? lteVal : ''}
                  onChange={(e) => upsertFilter(cfg.field, 'lte', e.target.value)}
                  className="h-10 rounded-[var(--rakit-radius)] border border-[var(--rakit-border)] bg-[var(--rakit-surface)] px-2.5 text-sm text-[var(--rakit-text)]"
                />
              </div>
            </div>
          );
        })}

        {hasActive && (
          <Button variant="ghost" size="sm" onClick={handleReset} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
            Reset Filter
          </Button>
        )}
      </div>

      {value.filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {value.filters.map((f) => {
            const label = Array.isArray(f.value) ? f.value.join(', ') : f.value;
            return (
              <Badge key={`${f.field}:${f.op}`} variant="accent" className="pr-1.5">
                <span>
                  {f.field} {f.op === 'eq' ? '=' : f.op} {label}
                </span>
                <button
                  type="button"
                  aria-label={`Hapus filter ${f.field}`}
                  onClick={() => removeFilter(f)}
                  className="ml-1 rounded-full p-0.5 hover:bg-black/10"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
