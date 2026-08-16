import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HardHat, Plus, Users, Clock, DollarSign } from 'lucide-react';

export function LabourPage() {
  const [labourList] = useState([
    { id: '1', name: 'Masonry Crew Alpha', skill: 'Bricklaying & Masonry', count: 12, wage: '$25/hr', status: 'ON_SITE', project: 'Downtown Highrise' },
    { id: '2', name: 'Steel Fixing Team', skill: 'Rebar & Steel Framing', count: 8, wage: '$30/hr', status: 'ON_SITE', project: 'Suburban Villa Complex' },
    { id: '3', name: 'Electrical Contractors', skill: 'Wiring & Site Power', count: 5, wage: '$35/hr', status: 'SCHEDULED', project: 'Downtown Highrise' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Labour & Subcontractors</h1>
          <p className="text-muted-foreground">Manage daily site crews, wages, trades, and site attendance.</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add Labour Group
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Site Workers</CardTitle>
            <Users className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">25 Personnel</div>
            <p className="text-xs text-muted-foreground mt-1">Across 3 active trade crews</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Daily Labour Burn Rate</CardTitle>
            <DollarSign className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$5,400 / day</div>
            <p className="text-xs text-muted-foreground mt-1">Based on active crew hours</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Site Shifts Today</CardTitle>
            <Clock className="h-5 w-5 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Shift A (07:00 - 16:00)</div>
            <p className="text-xs text-muted-foreground mt-1">100% check-in status</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Registered Trade Crews</CardTitle>
          <CardDescription>Direct trade teams and subcontracted labour forces.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {labourList.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 last:border-0 last:pb-0 gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg">{item.name}</span>
                    <Badge variant={item.status === 'ON_SITE' ? 'success' : 'outline'}>
                      {item.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Trade: <span className="font-medium text-foreground">{item.skill}</span> • Site: {item.project}
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground block">Crew Size</span>
                    <span className="font-semibold">{item.count} Workers</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Rate</span>
                    <span className="font-semibold">{item.wage}</span>
                  </div>
                  <Button variant="outline" size="sm">Log Attendance</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
