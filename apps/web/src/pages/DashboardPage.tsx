import { useQuery } from '@tanstack/react-query';
import { projectApi, taskApi, expenseApi } from '@/services/api.service';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ErrorState } from '@/components/ui/error-state';
import { Building2, CheckSquare, Receipt, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { Project, Task, Expense } from '@prorg/shared';

export function DashboardPage() {
  const { data: projectsData, isLoading: projectsLoading, error: projectsError } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectApi.getAll({ limit: 100 }),
  });
  const projects = projectsData?.data;

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskApi.getAll(),
  });

  const { data: expenses, isLoading: expensesLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => expenseApi.getAll(),
  });

  if (projectsLoading || tasksLoading || expensesLoading) {
    return <LoadingSpinner size="lg" label="Loading dashboard metric data..." />;
  }

  if (projectsError) {
    return <ErrorState title="Failed to load dashboard" message="Could not connect to backend server." />;
  }

  const projectList: Project[] = (projects as any[]) || [];
  const taskList: Task[] = tasks || [];
  const expenseList: Expense[] = expenses || [];

  const totalProjects = projectList.length;
  const activeProjects = projectList.filter((p: Project) => p.status === 'IN_PROGRESS').length;
  const completedTasks = taskList.filter((t: Task) => t.status === 'COMPLETED' || t.status === 'DONE').length;
  const inProgressTasks = taskList.filter((t: Task) => t.status === 'IN_PROGRESS').length;

  const totalBudget = projectList.reduce((acc: number, p: Project) => acc + Number(p.budget || 0), 0);
  const totalSpent = expenseList.reduce((acc: number, e: Expense) => acc + Number(e.amount || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Executive Construction Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of live site progress, budget allocation, tasks, and site resources.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1 text-sm bg-accent/50">
            <span className="h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />
            Live Site Status
          </Badge>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            <Building2 className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects} / {totalProjects}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalProjects - activeProjects} pending or planning
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tasks Completed</CardTitle>
            <CheckSquare className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedTasks} / {taskList.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {inProgressTasks} tasks currently in progress
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Portfolio Budget</CardTitle>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalBudget.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all active sites
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-rose-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Incurred Expenses</CardTitle>
            <Receipt className="h-5 w-5 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalSpent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalBudget > 0 ? `${((totalSpent / totalBudget) * 100).toFixed(1)}% of total budget` : 'No budget set'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Projects Status Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Project Progress & Status</CardTitle>
            <Link to="/projects" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {projectList.slice(0, 4).map((p: Project) => (
              <div key={p.id} className="space-y-2 border-b pb-3 last:border-0 last:pb-0">
                <div className="flex items-center justify-between text-sm">
                  <div className="font-semibold text-foreground">{p.name}</div>
                  <Badge variant={p.status === 'IN_PROGRESS' ? 'success' : 'warning'}>
                    {p.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Location: {p.location || 'N/A'}</span>
                  <span>{p.completionPercentage ?? p.progressPercentage ?? 0}% Complete</span>
                </div>
                <Progress value={p.completionPercentage ?? p.progressPercentage ?? 0} />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Priority Site Tasks */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Critical Site Tasks</CardTitle>
            <Link to="/tasks" className="text-sm text-primary hover:underline flex items-center gap-1">
              View tasks <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {taskList.slice(0, 5).map((t: Task) => (
              <div key={t.id} className="flex items-center justify-between border-b pb-2.5 last:border-0">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">{t.title}</p>
                  <p className="text-xs text-muted-foreground">Project: {t.project?.name || 'General'}</p>
                </div>
                <div className="flex items-center gap-2">
                  {t.priority === 'URGENT' || t.priority === 'HIGH' ? (
                    <Badge variant="destructive" className="flex items-center gap-1 text-[11px]">
                      <AlertTriangle className="h-3 w-3" /> {t.priority}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[11px]">{t.priority}</Badge>
                  )}
                  <Badge variant={t.status === 'COMPLETED' ? 'success' : 'orange'} className="text-[11px]">
                    {t.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
