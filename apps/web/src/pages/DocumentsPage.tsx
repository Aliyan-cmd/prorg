import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Upload, Download, Eye, FileCheck } from 'lucide-react';

export function DocumentsPage() {
  const [documents] = useState([
    { id: '1', title: 'Architectural Structural Blueprints Rev 3.2', category: 'BLUEPRINT', size: '14.2 MB', updated: '2026-08-12', project: 'Downtown Highrise' },
    { id: '2', title: 'Municipal Building Permit #2026-449', category: 'PERMIT', size: '2.1 MB', updated: '2026-07-28', project: 'Downtown Highrise' },
    { id: '3', title: 'Site Subcontractor Services Agreement', category: 'CONTRACT', size: '850 KB', updated: '2026-08-01', project: 'Suburban Villa Complex' },
    { id: '4', title: 'Geotechnical Soil Test Safety Report', category: 'SAFETY', size: '4.8 MB', updated: '2026-07-15', project: 'Downtown Highrise' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Documents & Vault</h1>
          <p className="text-muted-foreground">Store site blueprints, permits, compliance safety certificates, and contracts.</p>
        </div>
        <Button className="gap-2">
          <Upload className="h-4 w-4" /> Upload Document
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {documents.map((doc) => (
          <Card key={doc.id} className="shadow-sm flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <Badge variant="outline" className="text-[10px] uppercase">
                  {doc.category}
                </Badge>
                <FileCheck className="h-5 w-5 text-emerald-600" />
              </div>
              <CardTitle className="text-lg mt-2 leading-snug">{doc.title}</CardTitle>
              <CardDescription className="text-xs">Project: {doc.project}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              <div className="flex justify-between text-xs text-muted-foreground border-t pt-3">
                <span>Size: {doc.size}</span>
                <span>Updated: {doc.updated}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="w-full gap-1">
                  <Eye className="h-3.5 w-3.5" /> View
                </Button>
                <Button variant="outline" size="sm" className="w-full gap-1">
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
