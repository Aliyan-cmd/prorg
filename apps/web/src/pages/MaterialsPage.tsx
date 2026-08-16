import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, Plus, AlertTriangle, Truck } from 'lucide-react';

export function MaterialsPage() {
  const [materials] = useState([
    { id: '1', name: 'Portland Cement Grade 53', category: 'Concrete & Masonry', quantity: 450, unit: 'Bags', minThreshold: 100, project: 'Downtown Highrise', status: 'IN_STOCK' },
    { id: '2', name: '16mm TMT Steel Rebar', category: 'Structural Steel', quantity: 2.5, unit: 'Tons', minThreshold: 5, project: 'Downtown Highrise', status: 'LOW_STOCK' },
    { id: '3', name: 'Red Clay Bricks', category: 'Masonry', quantity: 15000, unit: 'Pcs', minThreshold: 2000, project: 'Suburban Villa Complex', status: 'IN_STOCK' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Materials & Inventory</h1>
          <p className="text-muted-foreground">Track site inventory, material requisitions, and stock thresholds.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Truck className="h-4 w-4" /> Log Delivery
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Add Material Item
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {materials.map((item) => (
          <Card key={item.id} className="shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <Badge variant="outline" className="text-[10px] uppercase">
                  {item.category}
                </Badge>
                <Badge variant={item.status === 'IN_STOCK' ? 'success' : 'destructive'}>
                  {item.status.replace('_', ' ')}
                </Badge>
              </div>
              <CardTitle className="text-lg mt-2">{item.name}</CardTitle>
              <CardDescription className="text-xs">Project: {item.project}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-2 text-sm">
              <div className="flex justify-between items-baseline border-t pt-3">
                <span className="text-muted-foreground">Current Stock</span>
                <span className="text-2xl font-bold text-foreground">
                  {item.quantity} <span className="text-sm font-normal text-muted-foreground">{item.unit}</span>
                </span>
              </div>

              {item.status === 'LOW_STOCK' && (
                <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 p-2 rounded-md font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Below minimum threshold ({item.minThreshold} {item.unit})</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
