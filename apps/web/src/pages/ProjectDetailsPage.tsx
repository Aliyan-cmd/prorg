import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  DollarSign,
  User,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  MoreVertical,
  Pencil,
  Archive,
  Building2,
  FileText,
  BarChart3,
} from 'lucide-react';

import { projectApi } from '@/services/api.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ErrorState } from '@/components/ui/error-state';
import { ProjectStatusBadge } from '@/components/projects/ProjectStatusBadge';
import type { ProjectStatus } from '@/components/projects/ProjectStatusBadge';
import { EditProjectModal } from '@/components/projects/EditProjectModal';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function formatDate(d: string | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function daysRemaining(expected: string): number {
  return Math.ceil((new Date(expected).getTime() - Date.now()) / 86_400_000);
}

// ── Budget ring (simple arc SVG) ──────────────────────────────────────────────

function BudgetRing({ spent, budget }: { spent: number; budget: number }) {
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const colour = pct >= 90 ? '#ef4444' : pct >= 75 ? '#f97316' : '#22c55e';

  return (
    <div className="relative flex items-center justify-center">
      <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
        <circle cx="48" cy="48" r={r} fill="none" stroke="currentColor" strokeWidth="8"
          className="text-muted/30" />
        <circle cx="48" cy="48" r={r} fill="none" stroke={colour} strokeWidth="8"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      </svg>
      <div className="absolute text-center">
        <div className="text-lg font-bold leading-none" style={{ color: colour }}>{Math.round(pct)}%</div>
        <div className="text-[10px] text-muted-foreground mt-0.5">used</div>
      </div>
    </div>
  );
}

// ── Status selector ───────────────────────────────────────────────────────────

const STATUS_TRANSITIONS: Record<ProjectStatus, ProjectStatus[]> = {
  PLANNING: ['IN_PROGRESS', 'ON_HOLD', 'CANCELLED'],
  IN_PROGRESS: ['ON_HOLD', 'COMPLETED', 'CANCELLED'],
  ON_HOLD: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

const STATUS_LABELS: Record<ProjectStatus, string> = {
  PLANNING: 'Planning',
  IN_PROGRESS: 'Active',
  ON_HOLD: 'On Hold',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

// ── Main component ────────────────────────────────────────────────────────────

export function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  const [showEdit, setShowEdit] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const { data: project, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectApi.getById(id!),
    enabled: !!id,
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => projectApi.changeStatus(id!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowStatusMenu(false);
    },
  });

  const archiveMutation = useMutation({
    mutationFn: () => projectApi.archive(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
  });

  if (isLoading) return <LoadingSpinner size="lg" label="Loading project…" />;
  if (error || !project)
    return <ErrorState title="Project Not Found" message="The requested project could not be found." />;

  const status = project.status as ProjectStatus;
  const budget = Number(project.budget ?? 0);
  const spent = Number(project.totalSpent ?? 0);
  const remaining = Number(project.remainingBudget ?? budget - spent);
  const progress = Number(project.progressPercentage ?? 0);
  const pmName = project.projectManager
    ? `${project.projectManager.firstName} ${project.projectManager.lastName}`
    : 'Unassigned';
  const tasks: any[] = project.tasks ?? [];
  const expenses: any[] = project.expenses ?? [];
  const days = daysRemaining(project.expectedEndDate);
  const isOverdue = days < 0 && !['COMPLETED', 'CANCELLED'].includes(status);

  const availableTransitions = STATUS_TRANSITIONS[status] ?? [];

  return (
    <div className="space-y-6">
      {/* Back nav */}
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      {/* ── Hero Card ──────────────────────────────────────────────────────── */}
      <Card className={cn(
        'border-l-4 shadow-md',
        status === 'IN_PROGRESS' && 'border-l-orange-400',
        status === 'PLANNING' && 'border-l-blue-400',
        status === 'ON_HOLD' && 'border-l-yellow-400',
        status === 'COMPLETED' && 'border-l-green-500',
        status === 'CANCELLED' && 'border-l-red-400',
      )}>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            {/* Title */}
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {project.code && (
                  <Badge variant="outline" className="font-mono text-xs">{project.code}</Badge>
                )}
                <ProjectStatusBadge status={status} />
                {isOverdue && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-700 px-2 py-0.5 text-xs font-semibold border border-red-200">
                    <AlertCircle className="h-3 w-3" />
                    {Math.abs(days)}d overdue
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold leading-tight">{project.name}</h1>
              {project.description && (
                <p className="text-muted-foreground text-sm max-w-2xl">{project.description}</p>
              )}
            </div>

            {/* Actions */}
            {canManage && (
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => setShowEdit(true)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                {availableTransitions.length > 0 && (
                  <div className="relative">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => setShowStatusMenu((v) => !v)}
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      Change Status
                    </Button>
                    {showStatusMenu && (
                      <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-lg border bg-background shadow-lg py-1">
                        {availableTransitions.map((s) => (
                          <button
                            key={s}
                            onClick={() => statusMutation.mutate(s)}
                            disabled={statusMutation.isPending}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-muted transition-colors"
                          >
                            {STATUS_LABELS[s]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => setShowActions((v) => !v)}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                  {showActions && (
                    <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-lg border bg-background shadow-lg py-1">
                      <button
                        onClick={() => {
                          setShowActions(false);
                          if (confirm(`Archive project "${project.name}"? This will set it to cancelled.`)) {
                            archiveMutation.mutate();
                          }
                        }}
                        disabled={status === 'CANCELLED' || archiveMutation.isPending}
                        className="w-full px-4 py-2 text-left text-sm text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2 disabled:opacity-40"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        Archive Project
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardHeader>

        {/* Quick info bar */}
        <CardContent className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Client</div>
                <div className="font-semibold text-sm">{project.client}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Location</div>
                <div className="font-semibold text-sm">{project.location}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-violet-500 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Project Manager</div>
                <div className="font-semibold text-sm">{pmName}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Timeline</div>
                <div className="font-semibold text-sm">
                  {formatDate(project.startDate).split(',')[0]}
                  {' → '}
                  {formatDate(project.expectedEndDate).split(',')[0]}
                </div>
                {!['COMPLETED', 'CANCELLED'].includes(status) && (
                  <div className={cn('text-xs mt-0.5', isOverdue ? 'text-red-500 font-medium' : 'text-muted-foreground')}>
                    {isOverdue ? `${Math.abs(days)}d overdue` : `${days}d remaining`}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Financial + Progress row ───────────────────────────────────────── */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Budget Card */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-base">Financial Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <BudgetRing spent={spent} budget={budget} />
              <div className="flex-1 space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-xs text-muted-foreground">Total Budget</div>
                    <div className="text-xl font-bold">{formatCurrency(budget)}</div>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-orange-400 inline-block" />
                      Spent
                    </span>
                    <span className="font-semibold text-orange-600">{formatCurrency(spent)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
                      Remaining
                    </span>
                    <span className="font-semibold text-emerald-600">{formatCurrency(remaining)}</span>
                  </div>
                </div>
                {budget > 0 && (
                  <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        spent / budget >= 0.9 ? 'bg-red-500' : spent / budget >= 0.75 ? 'bg-orange-400' : 'bg-emerald-500'
                      )}
                      style={{ width: `${Math.min(100, (spent / budget) * 100)}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Card */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Overall Progress</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-6">
              {/* Ring */}
              <div className="relative flex items-center justify-center">
                <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
                  <circle cx="48" cy="48" r="36" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/30" />
                  <circle cx="48" cy="48" r="36" fill="none" stroke="hsl(var(--primary))" strokeWidth="8"
                    strokeDasharray={`${(progress / 100) * 226.2} 226.2`} strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 0.8s ease' }} />
                </svg>
                <div className="absolute text-center">
                  <div className="text-lg font-bold text-primary leading-none">{progress}%</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">complete</div>
                </div>
              </div>
              <div className="flex-1 space-y-3">
                <Progress value={progress} className="h-3" />
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="text-xs text-muted-foreground">Tasks</div>
                    <div className="font-bold text-lg">{project._count?.tasks ?? tasks.length}</div>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="text-xs text-muted-foreground">Expenses</div>
                    <div className="font-bold text-lg">{project._count?.expenses ?? expenses.length}</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Recent Tasks + Expenses ────────────────────────────────────────── */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Tasks */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">
                Recent Tasks
                {tasks.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    ({tasks.filter((t: any) => t.status === 'DONE').length}/{tasks.length} done)
                  </span>
                )}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No tasks recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {tasks.slice(0, 6).map((task: any) => {
                  const isDone = task.status === 'DONE';
                  const isBlocked = task.status === 'BLOCKED';
                  return (
                    <div key={task.id} className="flex items-center justify-between rounded-lg p-2 hover:bg-muted/40 transition-colors gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={cn(
                          'h-2 w-2 rounded-full shrink-0',
                          isDone ? 'bg-green-500' : isBlocked ? 'bg-red-500' : 'bg-orange-400'
                        )} />
                        <span className={cn('text-sm truncate', isDone && 'line-through text-muted-foreground')}>
                          {task.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {task.priority && (
                          <Badge variant="outline" className="text-[10px] px-1.5">
                            {task.priority}
                          </Badge>
                        )}
                        <span className={cn(
                          'text-[10px] font-semibold px-1.5 py-0.5 rounded',
                          isDone ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                        )}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expenses */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-base">Recent Expenses</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No expenses logged yet.</p>
            ) : (
              <div className="space-y-2">
                {expenses.slice(0, 6).map((exp: any) => (
                  <div key={exp.id} className="flex items-center justify-between rounded-lg p-2 hover:bg-muted/40 transition-colors gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{exp.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {exp.category} · {formatDate(exp.date)}
                      </div>
                    </div>
                    <div className="shrink-0 font-semibold text-sm text-orange-600">
                      {formatCurrency(Number(exp.amount))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Work Progress (if available) ───────────────────────────────────── */}
      {project.workProgress && project.workProgress.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-violet-500" />
              <CardTitle className="text-base">Construction Phase Progress</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {project.workProgress.map((wp: any) => (
                <div key={wp.id} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{wp.phase.replace('_', ' ')}</span>
                    <span className="text-muted-foreground">
                      {wp.actualPercentage}% / {wp.plannedPercentage}% planned
                    </span>
                  </div>
                  <div className="relative h-2 bg-gray-100 rounded-full overflow-visible">
                    <div
                      className="absolute h-full rounded-full bg-violet-400"
                      style={{ width: `${wp.plannedPercentage}%`, opacity: 0.3 }}
                    />
                    <div
                      className="absolute h-full rounded-full bg-violet-600"
                      style={{ width: `${wp.actualPercentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Project metadata ────────────────────────────────────────────────── */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-base">Project Information</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Created</dt>
              <dd className="mt-1 font-medium">{formatDate(project.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Last Updated</dt>
              <dd className="mt-1 font-medium">{formatDate(project.updatedAt)}</dd>
            </div>
            {project.actualEndDate && (
              <div>
                <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Actual End Date</dt>
                <dd className="mt-1 font-medium">{formatDate(project.actualEndDate)}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Documents</dt>
              <dd className="mt-1 font-medium">{project._count?.documents ?? 0}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Edit modal */}
      {showEdit && (
        <EditProjectModal
          project={project}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  );
}
