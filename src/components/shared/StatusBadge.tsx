import { Badge } from '@/components/ui/badge';
import type { MatterStatus } from '@/types/legal';
import { cn } from '@/lib/utils';

const statusStyles: Record<MatterStatus, string> = {
  Active: 'border-green-500/30 bg-green-500/15 text-green-400',
  'Pending Review': 'border-yellow-500/30 bg-yellow-500/15 text-yellow-400',
  'In Discovery': 'border-blue-500/30 bg-blue-500/15 text-blue-400',
  Closed: 'border-gray-500/30 bg-gray-500/15 text-gray-400',
  'On Hold': 'border-orange-500/30 bg-orange-500/15 text-orange-400',
};

interface StatusBadgeProps {
  status: MatterStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(statusStyles[status], className)}
    >
      {status}
    </Badge>
  );
}
