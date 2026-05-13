import { useState } from 'react';
import { Plus, LayoutGrid, List, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { KanbanBoard } from '@/components/matters/KanbanBoard';
import { MattersTable } from '@/components/matters/MattersTable';
import { MatterDialog } from '@/components/matters/MatterDialog';
import { useClients } from '@/hooks/useClients';
import { useMatters } from '@/hooks/useMatters';
import type { Matter, MatterStatus, MatterPriority } from '@/types/legal';
import { MATTER_STATUSES, MATTER_PRIORITIES } from '@/types/legal';
import type { MatterInput } from '@/lib/validation/legal';

type ViewMode = 'board' | 'table';

export default function MattersPage() {
  const { clients } = useClients();
  const { matters, addMatter, updateMatter, deleteMatter, updateMatterStatus } = useMatters();

  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [search, setSearch] = useState('');
  const [filterClientId, setFilterClientId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<MatterStatus | 'all'>('all');
  const [filterPriority, setFilterPriority] = useState<MatterPriority | 'all'>('all');
  const [filterAttorney, setFilterAttorney] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMatter, setEditingMatter] = useState<Matter | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = matters.filter((m) => {
    if (filterClientId !== 'all' && m.clientId !== filterClientId) return false;
    if (filterStatus !== 'all' && m.status !== filterStatus) return false;
    if (filterPriority !== 'all' && m.priority !== filterPriority) return false;
    if (filterAttorney && !m.assignedAttorney.toLowerCase().includes(filterAttorney.toLowerCase())) return false;
    if (search && !m.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function handleSave(data: MatterInput) {
    const tags = data.tags
      ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    if (editingMatter) {
      updateMatter({ ...editingMatter, ...data, tags });
    } else {
      addMatter({ ...data, tags });
    }
  }

  function handleEdit(m: Matter) {
    setEditingMatter(m);
    setDialogOpen(true);
  }

  function handleAdd() {
    setEditingMatter(null);
    setDialogOpen(true);
  }

  function handleDelete() {
    if (deleteId) {
      deleteMatter(deleteId);
      setDeleteId(null);
      toast.success('Matter deleted');
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Matters</h1>
          <p className="text-muted-foreground text-sm">{matters.length} matters total</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border">
            <Button
              variant={viewMode === 'board' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-r-none border-0"
              onClick={() => setViewMode('board')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-l-none border-0 border-l"
              onClick={() => setViewMode('table')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={handleAdd} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Matter
          </Button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search matters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-48"
          />
        </div>

        <Select value={filterClientId} onValueChange={setFilterClientId}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All Clients" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Clients</SelectItem>
            {clients.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filterStatus}
          onValueChange={(v) => setFilterStatus(v as MatterStatus | 'all')}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {MATTER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filterPriority}
          onValueChange={(v) => setFilterPriority(v as MatterPriority | 'all')}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            {MATTER_PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          placeholder="Attorney..."
          value={filterAttorney}
          onChange={(e) => setFilterAttorney(e.target.value)}
          className="w-36"
        />
      </div>

      {/* Content */}
      {viewMode === 'board' ? (
        <KanbanBoard
          matters={filtered}
          clients={clients}
          onEdit={handleEdit}
          onDelete={(id) => setDeleteId(id)}
          updateMatterStatus={updateMatterStatus}
        />
      ) : (
        <MattersTable
          matters={filtered}
          clients={clients}
          onEdit={handleEdit}
          onDelete={(id) => setDeleteId(id)}
        />
      )}

      <MatterDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingMatter={editingMatter}
        clients={clients}
        onSave={handleSave}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete matter?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
