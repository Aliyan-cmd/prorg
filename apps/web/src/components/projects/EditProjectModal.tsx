import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Pencil, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { projectApi, usersApi } from '@/services/api.service';

// ── Validation schema ─────────────────────────────────────────────────────────

const formSchema = z
  .object({
    name: z.string().min(1, 'Project name is required').max(200),
    description: z.string().optional(),
    client: z.string().min(1, 'Client name is required'),
    location: z.string().min(1, 'Location is required'),
    status: z.enum(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED']),
    startDate: z.string().min(1, 'Start date is required'),
    expectedEndDate: z.string().min(1, 'Expected end date is required'),
    actualEndDate: z.string().optional(),
    budget: z.coerce.number().positive('Budget must be greater than 0'),
    progressPercentage: z.coerce.number().min(0).max(100),
    projectManagerId: z.string().min(1, 'Project manager is required'),
  })
  .refine((d) => new Date(d.expectedEndDate) >= new Date(d.startDate), {
    message: 'End date must be after start date',
    path: ['expectedEndDate'],
  });

type FormValues = z.infer<typeof formSchema>;

function toDateInput(val: string | undefined | null): string {
  if (!val) return '';
  try {
    return new Date(val).toISOString().split('T')[0];
  } catch {
    return '';
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

interface EditProjectModalProps {
  project: {
    id: string;
    name: string;
    description?: string;
    client: string;
    location: string;
    status: string;
    startDate: string;
    expectedEndDate: string;
    actualEndDate?: string;
    budget: number;
    progressPercentage: number;
    projectManagerId: string;
  };
  onClose: () => void;
  onSuccess?: () => void;
}

export function EditProjectModal({ project, onClose, onSuccess }: EditProjectModalProps) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.getAll(),
  });

  const managerUsers = users.filter((u) =>
    ['ADMIN', 'PROJECT_MANAGER'].includes(u.role)
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: project.name,
      description: project.description ?? '',
      client: project.client,
      location: project.location,
      status: project.status as FormValues['status'],
      startDate: toDateInput(project.startDate),
      expectedEndDate: toDateInput(project.expectedEndDate),
      actualEndDate: toDateInput(project.actualEndDate),
      budget: Number(project.budget),
      progressPercentage: Number(project.progressPercentage),
      projectManagerId: project.projectManagerId,
    },
  });

  useEffect(() => {
    reset({
      name: project.name,
      description: project.description ?? '',
      client: project.client,
      location: project.location,
      status: project.status as FormValues['status'],
      startDate: toDateInput(project.startDate),
      expectedEndDate: toDateInput(project.expectedEndDate),
      actualEndDate: toDateInput(project.actualEndDate),
      budget: Number(project.budget),
      progressPercentage: Number(project.progressPercentage),
      projectManagerId: project.projectManagerId,
    });
  }, [project, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: FormValues) =>
      projectApi.update(project.id, {
        ...data,
        budget: Number(data.budget),
        progressPercentage: Number(data.progressPercentage),
        actualEndDate: data.actualEndDate || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', project.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      onSuccess?.();
      onClose();
    },
    onError: (err: any) => {
      setServerError(err?.response?.data?.error ?? 'Failed to update project. Please try again.');
    },
  });

  const onSubmit = (data: FormValues) => {
    setServerError(null);
    updateMutation.mutate(data);
  };

  const watchedStatus = watch('status');
  const watchedProgress = watch('progressPercentage');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="pb-4 border-b">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <Pencil className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <CardTitle>Edit Project</CardTitle>
                <CardDescription className="truncate max-w-xs">{project.name}</CardDescription>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors rounded-md p-1"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-5 pt-5">
            {serverError && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {serverError}
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Project Name *</Label>
              <Input id="edit-name" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            {/* Client + Location */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-client">Client Name *</Label>
                <Input id="edit-client" {...register('client')} />
                {errors.client && <p className="text-xs text-destructive">{errors.client.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-location">Site Location *</Label>
                <Input id="edit-location" {...register('location')} />
                {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
              </div>
            </div>

            {/* Status + PM */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-status">Project Status</Label>
                <select
                  id="edit-status"
                  {...register('status')}
                  className="w-full text-sm border border-input rounded-md px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="PLANNING">Planning</option>
                  <option value="IN_PROGRESS">Active</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-pm">Project Manager *</Label>
                <select
                  id="edit-pm"
                  {...register('projectManagerId')}
                  className="w-full text-sm border border-input rounded-md px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {managerUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName}
                    </option>
                  ))}
                </select>
                {errors.projectManagerId && (
                  <p className="text-xs text-destructive">{errors.projectManagerId.message}</p>
                )}
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-start">Start Date *</Label>
                <Input id="edit-start" type="date" {...register('startDate')} />
                {errors.startDate && <p className="text-xs text-destructive">{errors.startDate.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-end">Expected Completion *</Label>
                <Input id="edit-end" type="date" {...register('expectedEndDate')} />
                {errors.expectedEndDate && (
                  <p className="text-xs text-destructive">{errors.expectedEndDate.message}</p>
                )}
              </div>
              {watchedStatus === 'COMPLETED' && (
                <div className="space-y-1.5">
                  <Label htmlFor="edit-actual-end">Actual End Date</Label>
                  <Input id="edit-actual-end" type="date" {...register('actualEndDate')} />
                </div>
              )}
            </div>

            {/* Budget */}
            <div className="space-y-1.5">
              <Label htmlFor="edit-budget">Total Budget ($) *</Label>
              <Input id="edit-budget" type="number" min="1" step="1000" {...register('budget')} />
              {errors.budget && <p className="text-xs text-destructive">{errors.budget.message}</p>}
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <Label htmlFor="edit-progress">
                Overall Progress — <span className="font-bold text-primary">{watchedProgress}%</span>
              </Label>
              <input
                id="edit-progress"
                type="range"
                min="0"
                max="100"
                step="1"
                {...register('progressPercentage')}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea id="edit-description" rows={3} {...register('description')} />
            </div>
          </CardContent>

          <CardFooter className="border-t pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || updateMutation.isPending} className="min-w-[120px]">
              {(isSubmitting || updateMutation.isPending) ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…</>
              ) : (
                'Save Changes'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
