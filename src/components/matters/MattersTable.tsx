import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO, isAfter } from 'date-fns';
import { ChevronUp, ChevronDown, ChevronsUpDown, MoreHorizontal, Pencil, Eye, Trash2 } from 'lucide-react';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import type { Matter, Client } from '@/types/legal';

type SortKey = 'title' | 'type' | 'status' | 'priority' | 'dueDate' | 'progress';

interface MattersTableProps {
  matters: Matter[];
  clients: Client[];
  onEdit: (m: Matter) => void;
  onDelete: (id: string) => void;
}

function SortIcon({ active, dir }: { active: boolean; dir: 'asc' | 'desc' }) {
  if (!active) return <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground/50" />;
  return dir === 'asc'
    ? <ChevronUp className="h-3.5 w-3.5" />
    : <ChevronDown className="h-3.5 w-3.5" />;
}

export function MattersTable({ matters, clients, onEdit, onDelete }: MattersTableProps) {
  const navigate = useNavigate();
  const [sortKey, setSortKey] = useState<SortKey>('dueDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  const sorted = [...matters].sort((a, b) => {
    let aVal: string | number = a[sortKey] as string | number;
    let bVal: string | number = b[sortKey] as string | number;
    if (sortKey === 'priority') {
      const order = { High: 0, Medium: 1, Low: 2 };
      aVal = order[a.priority];
      bVal = order[b.priority];
    }
    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const today = new Date();

  function SortableHead({ label, field }: { label: string; field: SortKey }) {
    return (
      <TableHead>
        <button
          className="flex items-center gap-1 hover:text-foreground transition-colors"
          onClick={() => toggleSort(field)}
        >
          {label}
          <SortIcon active={sortKey === field} dir={sortDir} />
        </button>
      </TableHead>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableHead label="Title" field="title" />
            <TableHead>Client</TableHead>
            <SortableHead label="Type" field="type" />
            <SortableHead label="Status" field="status" />
            <SortableHead label="Priority" field="priority" />
            <TableHead>Attorney</TableHead>
            <SortableHead label="Due Date" field="dueDate" />
            <SortableHead label="Progress" field="progress" />
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.length === 0 && (
            <TableRow>
              <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                No matters found
              </TableCell>
            </TableRow>
          )}
          {sorted.map((matter) => {
            const client = clients.find((c) => c.id === matter.clientId);
            const overdue =
              matter.status !== 'Closed' && isAfter(today, parseISO(matter.dueDate));
            return (
              <TableRow key={matter.id} className="group">
                <TableCell>
                  <button
                    className="font-medium text-left hover:underline"
                    onClick={() => navigate(`/matters/${matter.id}`)}
                  >
                    {matter.title}
                  </button>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {client?.name ?? '—'}
                </TableCell>
                <TableCell className="text-sm">{matter.type}</TableCell>
                <TableCell>
                  <StatusBadge status={matter.status} />
                </TableCell>
                <TableCell>
                  <PriorityBadge priority={matter.priority} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {matter.assignedAttorney}
                </TableCell>
                <TableCell
                  className={`text-sm ${overdue ? 'text-red-400 font-medium' : 'text-muted-foreground'}`}
                >
                  {format(parseISO(matter.dueDate), 'MMM d, yyyy')}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={matter.progress} className="h-2 w-16" />
                    <span className="text-xs text-muted-foreground">{matter.progress}%</span>
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/matters/${matter.id}`)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Detail
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(matter)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(matter.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
