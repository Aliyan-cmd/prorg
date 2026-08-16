import { Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  DollarSign,
  User,
  TrendingUp,
  Building2,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ProjectStatusBadge, getStatusStripe } from './ProjectStatusBadge';
import type { ProjectStatus } from './ProjectStatusBadge';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: {
    id: string;
    code?: string;
    name: string;
    description?: string;
    client: string;
    location: string;
    status: string;
    startDate: string;
    expectedEndDate: string;
    budget: number;
    totalSpent: number;
    remainingBudget: number;
    progressPercentage: number;
    projectManager?: { id: string; firstName: string; lastName: string; email: string } | null;
    _count?: { tasks: number; expenses: number; documents: number };
  };
  onEdit?: (id: string) => void;
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getBudgetHealthColour(spent: number, budget: number): string {
  if (!budget) return 'bg-gray-200';
  const pct = (spent / budget) * 100;
  if (pct >= 90) return 'bg-red-500';
  if (pct >= 75) return 'bg-orange-400';
  return 'bg-emerald-500';
}

export function ProjectCard({ project, onEdit }: ProjectCardProps) {
  const status = project.status as ProjectStatus;
  const budget = Number(project.budget ?? 0);
  const spent = Number(project.totalSpent ?? 0);
  const remaining = Number(project.remainingBudget ?? budget - spent);
  const progress = Number(project.progressPercentage ?? 0);
  const pmName = project.projectManager
    ? `${project.projectManager.firstName} ${project.projectManager.lastName}`
    : 'Unassigned';
  const budgetBarColour = getBudgetHealthColour(spent, budget);

  return (
    <Card
      className={cn(
        'flex flex-col border-l-4 shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 group',
        getStatusStripe(status)
      )}
    >
      {/* Header */}
      <CardHeader className="pb-3 pt-4 px-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {project.code && (
              <Badge variant="outline" className="mb-1.5 font-mono text-[10px] tracking-wide">
                {project.code}
              </Badge>
            )}
            <h3 className="text-base font-bold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {project.name}
            </h3>
          </div>
          <ProjectStatusBadge status={status} size="sm" />
        </div>
        {project.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{project.description}</p>
        )}
      </CardHeader>

      {/* Body */}
      <CardContent className="flex-1 px-5 pb-3 space-y-3">
        {/* Info grid */}
        <div className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="font-medium text-foreground truncate">{project.client}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{project.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{pmName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>
              {formatDate(project.startDate)} → {formatDate(project.expectedEndDate)}
            </span>
          </div>
        </div>

        {/* Budget breakdown */}
        <div className="rounded-lg bg-muted/50 p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <DollarSign className="h-3.5 w-3.5" />
              <span>Budget</span>
            </div>
            <span className="font-semibold text-foreground">{formatCurrency(budget)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Spent</span>
            <span className="font-medium text-orange-600">{formatCurrency(spent)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Remaining</span>
            <span className="font-medium text-emerald-600">{formatCurrency(remaining)}</span>
          </div>
          {/* Budget bar */}
          {budget > 0 && (
            <div className="mt-1">
              <div className="h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all', budgetBarColour)}
                  style={{ width: `${Math.min(100, (spent / budget) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Progress */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Progress</span>
            </div>
            <span className="font-semibold text-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Counts */}
        {project._count && (
          <div className="flex gap-3 pt-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              <span>{project._count.tasks} tasks</span>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              <span>{project._count.expenses} expenses</span>
            </div>
            <div className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              <span>{project._count.documents} docs</span>
            </div>
          </div>
        )}
      </CardContent>

      {/* Footer */}
      <CardFooter className="border-t px-5 py-3 gap-2">
        {onEdit && (
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-8"
            onClick={() => onEdit(project.id)}
          >
            Edit
          </Button>
        )}
        <Link to={`/projects/${project.id}`} className="flex-1">
          <Button variant="default" size="sm" className="w-full text-xs h-8">
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
