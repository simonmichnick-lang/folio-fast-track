import { CalendarDays, User } from 'lucide-react';
import { format, parseISO, isAfter } from 'date-fns';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { ClientAvatar } from '@/components/shared/ClientAvatar';
import type { Matter, Client } from '@/types/legal';
import { Pencil, Trash2 } from 'lucide-react';

interface MatterKanbanCardProps {
  matter: Matter;
  client: Client | undefined;
  onEdit: (m: Matter) => void;
  onDelete: (id: string) => void;
}

export function MatterKanbanCard({ matter, client, onEdit, onDelete }: MatterKanbanCardProps) {
  const overdue =
    matter.status !== 'Closed' && isAfter(new Date(), parseISO(matter.dueDate));

  function handleDragStart(e: React.DragEvent) {
    e.dataTransfer.setData('text/plain', matter.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  return (
    <Card
      draggable
      onDragStart={handleDragStart}
      className="cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow select-none group"
    >
      <CardHeader className="pb-2 pt-3 px-3">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-sm leading-snug line-clamp-2 flex-1">
            {matter.title}
          </p>
          <PriorityBadge priority={matter.priority} className="shrink-0 text-xs" />
        </div>
      </CardHeader>

      <CardContent className="px-3 pb-3 space-y-2.5">
        {client && (
          <div className="flex items-center gap-1.5">
            <ClientAvatar client={client} size="sm" />
            <span className="text-xs text-muted-foreground truncate">{client.name}</span>
          </div>
        )}

        <Progress value={matter.progress} className="h-1.5" />

        <div
          className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-400' : 'text-muted-foreground'}`}
        >
          <CalendarDays className="h-3 w-3 shrink-0" />
          <span>{format(parseISO(matter.dueDate), 'MMM d, yyyy')}</span>
          {overdue && <span className="font-medium">(Overdue)</span>}
        </div>

        {matter.tags.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {matter.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs py-0 px-1.5 h-4">
                {tag}
              </Badge>
            ))}
            {matter.tags.length > 2 && (
              <span className="text-xs text-muted-foreground">+{matter.tags.length - 2}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            <span className="truncate max-w-[100px]">{matter.assignedAttorney}</span>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => { e.stopPropagation(); onEdit(matter); }}
            >
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive hover:text-destructive"
              onClick={(e) => { e.stopPropagation(); onDelete(matter.id); }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
