import { useState, useCallback, useRef, useEffect } from 'react';
import { Search, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

export type SortField = 'createdAt' | 'name' | 'budget' | 'startDate' | 'progressPercentage' | 'status';

interface ProjectFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  selectedStatuses: ProjectStatus[];
  onStatusChange: (statuses: ProjectStatus[]) => void;
  sortBy: SortField;
  sortOrder: 'asc' | 'desc';
  onSortChange: (field: SortField, order: 'asc' | 'desc') => void;
  total: number;
  isLoading: boolean;
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string; colour: string }[] = [
  { value: 'PLANNING', label: 'Planning', colour: 'bg-blue-100 text-blue-800 border-blue-300 data-[active=true]:bg-blue-500 data-[active=true]:text-white data-[active=true]:border-blue-500' },
  { value: 'IN_PROGRESS', label: 'Active', colour: 'bg-orange-100 text-orange-800 border-orange-300 data-[active=true]:bg-orange-500 data-[active=true]:text-white data-[active=true]:border-orange-500' },
  { value: 'ON_HOLD', label: 'On Hold', colour: 'bg-yellow-100 text-yellow-800 border-yellow-300 data-[active=true]:bg-yellow-500 data-[active=true]:text-white data-[active=true]:border-yellow-500' },
  { value: 'COMPLETED', label: 'Completed', colour: 'bg-green-100 text-green-800 border-green-300 data-[active=true]:bg-green-600 data-[active=true]:text-white data-[active=true]:border-green-600' },
  { value: 'CANCELLED', label: 'Cancelled', colour: 'bg-red-100 text-red-800 border-red-300 data-[active=true]:bg-red-500 data-[active=true]:text-white data-[active=true]:border-red-500' },
];

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'name', label: 'Name' },
  { value: 'budget', label: 'Budget' },
  { value: 'startDate', label: 'Start Date' },
  { value: 'progressPercentage', label: 'Progress' },
  { value: 'status', label: 'Status' },
];

export function ProjectFilters({
  search,
  onSearchChange,
  selectedStatuses,
  onStatusChange,
  sortBy,
  sortOrder,
  onSortChange,
  total,
  isLoading,
}: ProjectFiltersProps) {
  const [localSearch, setLocalSearch] = useState(search);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search
  const handleSearchChange = useCallback(
    (val: string) => {
      setLocalSearch(val);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => onSearchChange(val), 300);
    },
    [onSearchChange]
  );

  // Keep local in sync if parent resets
  useEffect(() => {
    if (search !== localSearch) setLocalSearch(search);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const toggleStatus = (status: ProjectStatus) => {
    if (selectedStatuses.includes(status)) {
      onStatusChange(selectedStatuses.filter((s) => s !== status));
    } else {
      onStatusChange([...selectedStatuses, status]);
    }
  };

  const clearAll = () => {
    handleSearchChange('');
    onStatusChange([]);
  };

  const hasFilters = localSearch.length > 0 || selectedStatuses.length > 0;

  return (
    <div className="space-y-3">
      {/* Search + Sort row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            id="project-search"
            placeholder="Search projects by name, client, or location…"
            value={localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9 pr-8"
          />
          {localSearch && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <select
            id="project-sort-field"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortField, sortOrder)}
            className="text-sm border border-input rounded-md px-2 py-1.5 bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <Button
            id="project-sort-order"
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => onSortChange(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
            title={sortOrder === 'asc' ? 'Sort descending' : 'Sort ascending'}
          >
            <ArrowUpDown
              className={cn('h-3.5 w-3.5 transition-transform', sortOrder === 'asc' && 'rotate-180')}
            />
          </Button>
        </div>
      </div>

      {/* Status filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground font-medium shrink-0">Filter:</span>
        {STATUS_OPTIONS.map((opt) => {
          const active = selectedStatuses.includes(opt.value);
          return (
            <button
              key={opt.value}
              id={`filter-status-${opt.value.toLowerCase()}`}
              data-active={active}
              onClick={() => toggleStatus(opt.value)}
              className={cn(
                'text-xs rounded-full border px-3 py-1 font-medium transition-all',
                opt.colour
              )}
            >
              {opt.label}
            </button>
          );
        })}
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1 ml-1"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
        {!isLoading && (
          <span className="ml-auto text-xs text-muted-foreground">
            {total} project{total !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    </div>
  );
}
