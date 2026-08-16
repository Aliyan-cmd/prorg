import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi, projectApi } from '@/services/api.service';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { CheckSquare, Plus, AlertCircle, Calendar } from 'lucide-react';
import type { Task, Project } from '@prorg/shared';

export function TasksPage() {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: '',
    priority: 'MEDIUM',
    dueDate: '',
  });

  const { data: tasks, isLoading: tasksLoading, error } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskApi.getAll(),
  });

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectApi.getAll({ limit: 100 }),
  });
  const projects = projectsData?.data;

  const createMutation = useMutation({
    mutationFn: (newTask: any) => taskApi.create(newTask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowCreateModal(false);
      setFormData({ title: '', description: '', projectId: '', priority: 'MEDIUM', dueDate: '' });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: any }) => taskApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.projectId) return;
    createMutation.mutate({
      ...formData,
      dueDate: formData.dueDate || undefined,
    });
  };

  if (tasksLoading) return <LoadingSpinner size="lg" label="Loading site tasks..." />;
  if (error) return <ErrorState title="Error" message="Could not fetch tasks list." />;

  const filteredTasks = (tasks || []).filter((t: Task) => {
    if (filterStatus === 'ALL') return true;
    return t.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks & Milestones</h1>
          <p className="text-muted-foreground">Assign, track, and close out construction deliverables.</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Create Task
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b pb-3 overflow-x-auto">
        {['ALL', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'].map((status) => (
          <Button
            key={status}
            variant={filterStatus === status ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilterStatus(status)}
            className="capitalize"
          >
            {status.replace('_', ' ')}
          </Button>
        ))}
      </div>

      {/* Task Grid */}
      {filteredTasks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task: Task) => (
            <Card key={task.id} className="flex flex-col shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant={task.priority === 'URGENT' || task.priority === 'HIGH' ? 'destructive' : 'outline'}>
                    {task.priority} Priority
                  </Badge>
                  <Badge variant={task.status === 'COMPLETED' ? 'success' : 'orange'}>
                    {task.status.replace('_', ' ')}
                  </Badge>
                </div>
                <CardTitle className="text-lg mt-2">{task.title}</CardTitle>
                <CardDescription className="text-xs font-medium text-primary">
                  Project: {task.project?.name || 'General Site'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 text-sm text-muted-foreground space-y-3">
                <p className="line-clamp-2">{task.description || 'No detailed instructions provided.'}</p>
                {task.dueDate && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-600 font-medium">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                )}
              </CardContent>
              <CardFooter className="border-t pt-3 flex justify-between gap-2">
                {task.status !== 'COMPLETED' ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                    onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'COMPLETED' })}
                  >
                    Mark Complete
                  </Button>
                ) : (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center justify-center w-full">
                    ✓ Completed
                  </span>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description="There are no tasks matching your current status filter."
          actionLabel="Create Task"
          onAction={() => setShowCreateModal(true)}
        />
      )}

      {/* Task Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg shadow-xl">
            <CardHeader>
              <CardTitle>Create Site Task</CardTitle>
              <CardDescription>Assign work for construction teams and site managers.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Task Title</Label>
                  <Input
                    id="title"
                    required
                    placeholder="Pour Concrete Footings - Block B"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project">Project Site</Label>
                  <select
                    id="project"
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    value={formData.projectId}
                    onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                  >
                    <option value="">Select Project Site...</option>
                    {(projects as any[])?.map((p: Project) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.code || p.id.slice(0, 8)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <select
                      id="priority"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Task Description / Instructions</Label>
                  <Textarea
                    id="description"
                    placeholder="Technical guidelines, tools needed, safety instructions..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-3 border-t pt-4">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : 'Save Task'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
