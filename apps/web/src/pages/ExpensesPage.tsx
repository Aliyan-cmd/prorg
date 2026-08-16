import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { expenseApi, projectApi } from '@/services/api.service';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ErrorState } from '@/components/ui/error-state';
import { Receipt, Plus, DollarSign, Calendar } from 'lucide-react';
import type { Expense, Project } from '@prorg/shared';

export function ExpensesPage() {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'MATERIALS',
    projectId: '',
    vendor: '',
  });

  const { data: expenses, isLoading, error } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => expenseApi.getAll(),
  });

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectApi.getAll({ limit: 100 }),
  });
  const projects = projectsData?.data;

  const createMutation = useMutation({
    mutationFn: (newExp: any) => expenseApi.create(newExp),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      setShowCreateModal(false);
      setFormData({ title: '', amount: '', category: 'MATERIALS', projectId: '', vendor: '' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.projectId) return;
    createMutation.mutate({
      ...formData,
      amount: parseFloat(formData.amount) || 0,
      expenseDate: new Date().toISOString(),
    });
  };

  if (isLoading) return <LoadingSpinner size="lg" label="Loading site expense ledger..." />;
  if (error) return <ErrorState title="Error" message="Could not fetch expenses." />;

  const expenseList = expenses || [];
  const totalAmount = expenseList.reduce((sum: number, e: Expense) => sum + Number(e.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expenses & Purchasing Ledger</h1>
          <p className="text-muted-foreground">Record site purchases, subcontractor invoices, and equipment rentals.</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Record Expense
        </Button>
      </div>

      {/* Summary Card */}
      <Card className="bg-muted/30 border-l-4 border-l-rose-500 shadow-sm">
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Incurred Project Expenses</p>
            <p className="text-3xl font-bold text-foreground">${totalAmount.toLocaleString()}</p>
          </div>
          <Receipt className="h-10 w-10 text-rose-500 opacity-80" />
        </CardContent>
      </Card>

      {/* Expense Ledger Table */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Expense Transactions</CardTitle>
          <CardDescription>Recent site receipts and cost center entries.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {expenseList.map((exp: Expense) => (
              <div key={exp.id} className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 text-sm last:border-0 last:pb-0 gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{exp.title}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {exp.category}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-3">
                    <span>Project: {exp.project?.name || 'General'}</span>
                    {exp.vendor && <span>Vendor: {exp.vendor}</span>}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(exp.expenseDate || exp.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="text-right font-bold text-lg text-rose-600">
                  ${Number(exp.amount).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md shadow-xl">
            <CardHeader>
              <CardTitle>Record Site Expense</CardTitle>
              <CardDescription>Enter details for vendor receipt or invoice.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Expense Description</Label>
                  <Input
                    id="title"
                    required
                    placeholder="Ready-Mix Concrete Batch #4"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount ($)</Label>
                    <Input
                      id="amount"
                      type="number"
                      required
                      placeholder="4500"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <select
                      id="category"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="MATERIALS">Materials</option>
                      <option value="EQUIPMENT">Equipment Rental</option>
                      <option value="LABOUR">Labour & Wages</option>
                      <option value="PERMITS">Permits & Fees</option>
                      <option value="UTILITIES">Utilities & Power</option>
                      <option value="SUBCONTRACTOR">Subcontractor</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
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
                    <option value="">Select Project...</option>
                    {(projects as any[])?.map((p: Project) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vendor">Vendor / Supplier</Label>
                  <Input
                    id="vendor"
                    placeholder="Ultratech Concrete Supplies Ltd"
                    value={formData.vendor}
                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-3 border-t pt-4">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Saving...' : 'Save Expense'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
