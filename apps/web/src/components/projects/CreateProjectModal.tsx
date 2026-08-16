import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Building2, Loader2 } from 'lucide-react';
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
    code: z.string().max(50).optional(),
    description: z.string().optional(),
    client: z.string().min(1, 'Client name is required'),
    location: z.string().min(1, 'Location is required'),
    status: z.enum(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED']),
    startDate: z.string().min(1, 'Start date is required'),
    expectedEndDate: z.string().min(1, 'Expected end date is required'),
    budget: z.coerce.number().positive('Budget must be greater than 0'),
    projectManagerId: z.string().min(1, 'Project manager is required'),
  })
  .refine((d) => new Date(d.expectedEndDate) >= new Date(d.startDate), {
    message: 'End date must be after start date',
    path: ['expectedEndDate'],
  });

type FormValues = z.infer<typeof formSchema>;

// ── Component ─────────────────────────────────────────────────────────────────

interface CreateProjectModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export function CreateProjectModal({ onClose, onSuccess }: CreateProjectModalProps) {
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
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: 'PLANNING',
      startDate: new Date().toISOString().split('T')[0],
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormValues) =>
      projectApi.create({
        ...data,
        budget: Number(data.budget),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      onSuccess?.();
      onClose();
    },
    onError: (err: any) => {
      setServerError(err?.response?.data?.error ?? 'Failed to create project. Please try again.');
    },
  });

  const onSubmit = (data: FormValues) => {
    setServerError(null);
    createMutation.mutate(data);
  };

  // Auto-generate code preview
  const projectName = watch('name');
  const autoCode = projectName
    ? `PRJ-${new Date().getFullYear()}-${projectName.slice(0, 3).toUpperCase()}`
    : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="pb-4 border-b">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>New Construction Project</CardTitle>
                <CardDescription>Fill in the project details to get started</CardDescription>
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

            {/* Name + Code */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="create-name">Project Name *</Label>
                <Input
                  id="create-name"
                  placeholder="e.g. Downtown Office Tower Phase 2"
                  {...register('name')}
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-code">
                  Project Code
                  <span className="ml-1 text-xs text-muted-foreground">(auto if blank)</span>
                </Label>
                <Input
                  id="create-code"
                  placeholder={autoCode || 'PRJ-2026-001'}
                  {...register('code')}
                />
              </div>
            </div>

            {/* Client + Location */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="create-client">Client Name *</Label>
                <Input id="create-client" placeholder="e.g. Metro Development Group" {...register('client')} />
                {errors.client && <p className="text-xs text-destructive">{errors.client.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-location">Site Location *</Label>
                <Input id="create-location" placeholder="e.g. 100 Main St, Zone 4" {...register('location')} />
                {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
              </div>
            </div>

            {/* Status + Project Manager */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="create-status">Initial Status</Label>
                <select
                  id="create-status"
                  {...register('status')}
                  className="w-full text-sm border border-input rounded-md px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="PLANNING">Planning</option>
                  <option value="IN_PROGRESS">Active</option>
                  <option value="ON_HOLD">On Hold</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-pm">Project Manager *</Label>
                <select
                  id="create-pm"
                  {...register('projectManagerId')}
                  className="w-full text-sm border border-input rounded-md px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  defaultValue=""
                >
                  <option value="" disabled>Select a manager…</option>
                  {managerUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName} ({u.role.replace('_', ' ')})
                    </option>
                  ))}
                </select>
                {errors.projectManagerId && (
                  <p className="text-xs text-destructive">{errors.projectManagerId.message}</p>
                )}
              </div>
            </div>

            {/* Dates + Budget */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="create-start">Start Date *</Label>
                <Input id="create-start" type="date" {...register('startDate')} />
                {errors.startDate && <p className="text-xs text-destructive">{errors.startDate.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-end">Expected Completion *</Label>
                <Input id="create-end" type="date" {...register('expectedEndDate')} />
                {errors.expectedEndDate && (
                  <p className="text-xs text-destructive">{errors.expectedEndDate.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-budget">Total Budget ($) *</Label>
                <Input
                  id="create-budget"
                  type="number"
                  min="1"
                  step="1000"
                  placeholder="e.g. 5000000"
                  {...register('budget')}
                />
                {errors.budget && <p className="text-xs text-destructive">{errors.budget.message}</p>}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="create-description">Project Description</Label>
              <Textarea
                id="create-description"
                placeholder="Brief overview of the construction scope, objectives, or special notes…"
                rows={3}
                {...register('description')}
              />
            </div>
          </CardContent>

          <CardFooter className="border-t pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || createMutation.isPending} className="min-w-[120px]">
              {(isSubmitting || createMutation.isPending) ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating…</>
              ) : (
                'Create Project'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
