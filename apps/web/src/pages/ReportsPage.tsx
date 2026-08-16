import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Download, FileSpreadsheet, Printer } from 'lucide-react';

export function ReportsPage() {
  const reportTemplates = [
    { title: 'Monthly Executive Cost Summary', description: 'Comprehensive site budget, expenses, and purchasing audit breakdown.', type: 'Financial' },
    { title: 'Site Daily Work Progress Log', description: 'Consolidated logs of daily tasks, milestones, and workforce productivity.', type: 'Operations' },
    { title: 'Labour & Trade Crew Attendance Audit', description: 'Detailed time-card and wage report for subcontractors and direct labor.', type: 'HR & Labour' },
    { title: 'Material Stock Requisition & Inventory', description: 'Current site stock levels, consumption rates, and purchase alerts.', type: 'Inventory' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-muted-foreground">Generate automated reports for stakeholders, auditors, and site managers.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {reportTemplates.map((template, idx) => (
          <Card key={idx} className="shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{template.title}</CardTitle>
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3 border-t pt-4">
              <Button size="sm" variant="outline" className="gap-1.5 w-full">
                <FileSpreadsheet className="h-4 w-4" /> Export CSV / Excel
              </Button>
              <Button size="sm" variant="default" className="gap-1.5 w-full">
                <Printer className="h-4 w-4" /> Generate PDF Report
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
