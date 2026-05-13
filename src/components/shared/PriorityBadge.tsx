import { ArrowUp, ArrowRight, ArrowDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { MatterPriority } from '@/types/legal';
import { cn } from '@/lib/utils';

const priorityConfig: Record<
  MatterPriority,
  { icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  High: { icon: ArrowUp, className: 'border-red-500/30 bg-red-500/15 text-red-400' },
  Medium: { icon: ArrowRight, className: 'border-amber-500/30 bg-amber-500/15 text-amber-400' },
  Low: { icon: ArrowDown, className: 'border-gray-500/30 bg-gray-500/15 text-gray-400' },
};

interface PriorityBadgeProps {
  priority: MatterPriority;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const { icon: Icon, className: colorClass } = priorityConfig[priority];
  return (
    <Badge variant="outline" className={cn('gap-1', colorClass, className)}>
      <Icon className="h-3 w-3" />
      {priority}
    </Badge>
  );
}
