import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { HardHat } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex h-[70vh] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <HardHat className="h-8 w-8 text-muted-foreground" />
      </div>
      <h1 className="text-4xl font-bold tracking-tight">404 - Page Not Found</h1>
      <p className="mt-2 text-muted-foreground max-w-md">
        The site section or resource you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="mt-6">
        <Button>Return to Dashboard</Button>
      </Link>
    </div>
  );
}
