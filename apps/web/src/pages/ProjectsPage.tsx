import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, Plus, LayoutGrid, List, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

import { projectApi } from '@/services/api.service';
import type { ProjectFiltersParams } from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectFilters } from '@/components/projects/ProjectFilters';
import type { SortField } from '@/components/projects/ProjectFilters';
import type { ProjectStatus } from '@/components/projects/ProjectStatusBadge';
import { ProjectStatusBadge } from '@/components/projects/ProjectStatusBadge';
import { CreateProjectModal } from '@/components/projects/CreateProjectModal';
import { EditProjectModal } from '@/components/projects/EditProjectModal';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

type ViewMode = 'grid' | 'list';

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function ProjectsPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  // ── Filters state ─────────────────────────────────────────────────────────
  const [search, setSearch] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<ProjectStatus[]>([]);
  const [sortBy, setSortBy] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // ── Modal state ───────────────────────────────────────────────────────────
  const [showCreate, setShowCreate] = useState(false);
  const [editingProject, setEditingProject] = useState<any | null>(null);

  // ── Query ─────────────────────────────────────────────────────────────────
  const params: ProjectFiltersParams = {
    search: search || undefined,
    status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
    sortBy,
    sortOrder,
    page,
    limit: 12,
  };

  const { data, isLoading, error, isFetching } = useQuery({
    queryKey: ['projects', params],
    queryFn: () => projectApi.getAll(params),
    placeholderData: (prev) => prev,
  });

  const projects: any[] = data?.data ?? [];
  const total: number = data?.total ?? 0;
  const totalPages: number = data?.totalPages ?? 1;

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSearchChange = useCallback((v: string) => {
    setSearch(v);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((statuses: ProjectStatus[]) => {
    setSelectedStatuses(statuses);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((field: SortField, order: 'asc' | 'desc') => {
    setSortBy(field);
    setSortOrder(order);
    setPage(1);
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Construction Projects</h1>
          <p className="mt-1 text-muted-foreground">
            Manage sites, budgets, timelines, and build progress.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* View toggle */}
          <div className="flex rounded-md border overflow-hidden">
            <button
              id="view-grid"
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-muted-foreground hover:bg-muted'
              )}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              id="view-list"
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'list'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-muted-foreground hover:bg-muted'
              )}
              title="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          {canManage && (
            <Button id="create-project-btn" onClick={() => setShowCreate(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <ProjectFilters
        search={search}
        onSearchChange={handleSearchChange}
        selectedStatuses={selectedStatuses}
        onStatusChange={handleStatusChange}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        total={total}
        isLoading={isLoading}
      />

      {/* Content */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading projects…" />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-destructive/20 bg-destructive/5 p-12 text-center gap-3">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <div>
            <p className="font-semibold text-destructive">Failed to load projects</p>
            <p className="text-sm text-muted-foreground mt-1">Check your connection and try again.</p>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No projects found"
          description={
            search || selectedStatuses.length > 0
              ? 'No projects match your current filters. Try adjusting the search or filter criteria.'
              : 'Get started by creating your first construction project.'
          }
          actionLabel={canManage ? 'Create Project' : undefined}
          onAction={canManage ? () => setShowCreate(true) : undefined}
        />
      ) : (
        <>
          {/* Loading overlay during refetch */}
          <div className={cn('transition-opacity', isFetching ? 'opacity-60 pointer-events-none' : '')}>
            {viewMode === 'grid' ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((p: any) => (
                  <ProjectCard
                    key={p.id}
                    project={p}
                    onEdit={canManage ? (id) => setEditingProject(projects.find((x: any) => x.id === id)) : undefined}
                  />
                ))}
              </div>
            ) : (
              /* List view — compact table */
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Project</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Client</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Manager</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Timeline</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Budget</th>
                      <th className="px-4 py-3 text-center font-medium text-muted-foreground">Progress</th>
                      <th className="px-4 py-3 text-center font-medium text-muted-foreground">Status</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {projects.map((p: any) => {
                      const pmName = p.projectManager
                        ? `${p.projectManager.firstName} ${p.projectManager.lastName}`
                        : '—';
                      return (
                        <tr key={p.id} className="hover:bg-muted/30 transition-colors group">
                          <td className="px-4 py-3">
                            <div className="font-medium group-hover:text-primary transition-colors line-clamp-1">
                              {p.name}
                            </div>
                            {p.code && (
                              <div className="text-xs font-mono text-muted-foreground">{p.code}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                            <span className="line-clamp-1">{p.client}</span>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">
                            {pmName}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">
                            <div>{formatDate(p.startDate)}</div>
                            <div>→ {formatDate(p.expectedEndDate)}</div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="font-medium">{formatCurrency(Number(p.budget))}</div>
                            <div className="text-xs text-muted-foreground">
                              {formatCurrency(Number(p.totalSpent))} spent
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-xs font-semibold">{p.progressPercentage}%</span>
                              <div className="w-16 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-primary"
                                  style={{ width: `${p.progressPercentage}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <ProjectStatusBadge status={p.status as ProjectStatus} size="sm" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1 justify-end">
                              {canManage && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => setEditingProject(p)}
                                >
                                  Edit
                                </Button>
                              )}
                              <Link to={`/projects/${p.id}`}>
                                <Button variant="outline" size="sm" className="h-7 px-2 text-xs">
                                  View
                                </Button>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  const pg = i + 1;
                  return (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={cn(
                        'h-8 w-8 rounded-md text-sm font-medium transition-colors',
                        pg === page
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted text-muted-foreground'
                      )}
                    >
                      {pg}
                    </button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {showCreate && (
        <CreateProjectModal onClose={() => setShowCreate(false)} />
      )}
      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
        />
      )}
    </div>
  );
}
