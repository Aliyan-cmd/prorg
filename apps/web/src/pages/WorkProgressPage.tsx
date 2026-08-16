import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Plus, Calendar, CheckCircle2 } from 'lucide-react';

export function WorkProgressPage() {
  const [progressLogs] = useState([
    {
      id: '1',
      title: 'Foundation Slab Pouring Finished',
      workDone: 'Completed 300 cubic meters of grade M30 ready-mix concrete pouring for Block A basement.',
      completionPercentage: 25,
      date: '2026-08-15',
      project: 'Downtown Highrise',
      author: 'John Engineer',
    },
    {
      id: '2',
      title: 'Perimeter Excavation & Shoring',
      workDone: 'Excavation completed up to 6m depth. Soil retaining walls reinforced with steel sheet piling.',
      completionPercentage: 10,
      date: '2026-08-10',
      project: 'Suburban Villa Complex',
      author: 'Alex Manager',
    },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Work Progress & Site Logs</h1>
          <p className="text-muted-foreground">Daily construction logs, milestone achievements, and site inspections.</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add Daily Site Log
        </Button>
      </div>

      <div className="space-y-4">
        {progressLogs.map((log) => (
          <Card key={log.id} className="shadow-sm border-l-4 border-l-emerald-500">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <Badge variant="outline" className="mb-1 text-[10px]">
                    {log.project}
                  </Badge>
                  <CardTitle className="text-xl">{log.title}</CardTitle>
                </div>
                <Badge variant="success" className="text-xs">
                  {log.completionPercentage}% Overall Progress Target
                </Badge>
              </div>
              <CardDescription className="flex items-center gap-3 text-xs pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> {log.date}
                </span>
                <span>• Logged by: {log.author}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-foreground space-y-3">
              <p>{log.workDone}</p>
              <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium pt-2 border-t">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Site Quality Inspection Verified & Signed Off</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
