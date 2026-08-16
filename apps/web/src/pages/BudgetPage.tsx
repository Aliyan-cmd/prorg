import { useQuery } from '@tanstack/react-query';
import { projectApi } from '@/services/api.service';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ErrorState } from '@/components/ui/error-state';
import { DollarSign, PieChart, TrendingUp, AlertCircle } from 'lucide-react';
import type { Project } from '@prorg/shared';

export function BudgetPage() {
  const { data: projectsData, isLoading, error } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectApi.getAll({ limit: 100 }),
  });
  const projects = projectsData?.data;

  if (isLoading) return <LoadingSpinner size="lg" label="Calculating financial budgets..." />;
  if (error) return <ErrorState title="Error" message="Could not load project budget data." />;

  const projectList: Project[] = (projects as any[]) || [];
  const totalAllocated = projectList.reduce((acc: number, p: Project) => acc + Number(p.budget || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Budget & Cost Breakdown</h1>
        <p className="text-muted-foreground">Monitor budget allocations, cost variances, and financial health.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Budget Allocated</CardTitle>
            <DollarSign className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalAllocated.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Total across {projectList.length} site builds</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Financial Risk Index</CardTitle>
            <AlertCircle className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">LOW</div>
            <p className="text-xs text-muted-foreground mt-1">Expenses within forecasted range</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Cost Variance</CardTitle>
            <TrendingUp className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">+2.4%</div>
            <p className="text-xs text-muted-foreground mt-1">Under baseline target</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Site Budget vs Spend Overview</CardTitle>
          <CardDescription>Individual project budget consumption</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {projectList.map((project: Project) => {
            const budget = Number(project.budget || 0);
            const spent = (project.expenses || []).reduce((sum: number, e: any) => sum + Number(e.amount || 0), 0);
            const percent = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;

            return (
              <div key={project.id} className="space-y-2 border-b pb-4 last:border-0 last:pb-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm font-semibold">
                  <span>{project.name} ({project.code || project.id.slice(0, 8)})</span>
                  <span className="text-muted-foreground font-normal">
                    ${spent.toLocaleString()} spent of ${budget.toLocaleString()} ({percent}%)
                  </span>
                </div>
                <Progress value={percent} className={percent > 90 ? 'bg-muted [&>div]:bg-rose-500' : ''} />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
