import { cn } from '@/lib/utils';

export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; className: string; dotColor: string }
> = {
  PLANNING: {
    label: 'Planning',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
    dotColor: 'bg-blue-500',
  },
  IN_PROGRESS: {
    label: 'Active',
    className: 'bg-orange-100 text-orange-800 border-orange-200',
    dotColor: 'bg-orange-500',
  },
  ON_HOLD: {
    label: 'On Hold',
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    dotColor: 'bg-yellow-500',
  },
  COMPLETED: {
    label: 'Completed',
    className: 'bg-green-100 text-green-800 border-green-200',
    dotColor: 'bg-green-500',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'bg-red-100 text-red-800 border-red-200',
    dotColor: 'bg-red-500',
  },
};

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
}

export function ProjectStatusBadge({
  status,
  size = 'md',
  showDot = true,
  className,
}: ProjectStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.PLANNING;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        config.className,
        className
      )}
    >
      {showDot && (
        <span className={cn('h-1.5 w-1.5 rounded-full', config.dotColor)} />
      )}
      {config.label}
    </span>
  );
}

/** Stripe colour for the left border of project cards */
export function getStatusStripe(status: ProjectStatus): string {
  const stripes: Record<ProjectStatus, string> = {
    PLANNING: 'border-l-blue-400',
    IN_PROGRESS: 'border-l-orange-400',
    ON_HOLD: 'border-l-yellow-400',
    COMPLETED: 'border-l-green-500',
    CANCELLED: 'border-l-red-400',
  };
  return stripes[status] ?? 'border-l-gray-300';
}
