import { useRef, useState } from 'react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MatterKanbanCard } from './MatterKanbanCard';
import type { Matter, Client, MatterStatus } from '@/types/legal';
import { MATTER_STATUSES } from '@/types/legal';

interface KanbanBoardProps {
  matters: Matter[];
  clients: Client[];
  onEdit: (m: Matter) => void;
  onDelete: (id: string) => void;
  updateMatterStatus: (id: string, status: MatterStatus) => void;
}

interface KanbanColumnProps {
  status: MatterStatus;
  matters: Matter[];
  clients: Client[];
  onEdit: (m: Matter) => void;
  onDelete: (id: string) => void;
  onDrop: (matterId: string, status: MatterStatus) => void;
}

function KanbanColumn({ status, matters, clients, onEdit, onDelete, onDrop }: KanbanColumnProps) {
  const dragCounter = useRef(0);
  const [isOver, setIsOver] = useState(false);

  function handleDragEnter(e: React.DragEvent) {
    e.preventDefault();
    dragCounter.current += 1;
    setIsOver(true);
  }

  function handleDragLeave() {
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setIsOver(false);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    dragCounter.current = 0;
    setIsOver(false);
    const matterId = e.dataTransfer.getData('text/plain');
    if (matterId) onDrop(matterId, status);
  }

  return (
    <div
      className={`flex w-72 shrink-0 flex-col gap-3 rounded-lg border p-3 transition-colors ${
        isOver ? 'ring-2 ring-primary/50 bg-primary/5 border-primary/30' : 'bg-muted/20'
      }`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between">
        <StatusBadge status={status} />
        <span className="text-xs text-muted-foreground font-medium">{matters.length}</span>
      </div>
      <div className="flex flex-col gap-2 min-h-[200px]">
        {matters.map((matter) => (
          <MatterKanbanCard
            key={matter.id}
            matter={matter}
            client={clients.find((c) => c.id === matter.clientId)}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

export function KanbanBoard({ matters, clients, onEdit, onDelete, updateMatterStatus }: KanbanBoardProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {MATTER_STATUSES.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          matters={matters.filter((m) => m.status === status)}
          clients={clients}
          onEdit={onEdit}
          onDelete={onDelete}
          onDrop={updateMatterStatus}
        />
      ))}
    </div>
  );
}
