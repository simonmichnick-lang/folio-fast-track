import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, parseISO, isAfter } from 'date-fns';
import {
  ArrowLeft, Pencil, User, CalendarDays, Tag, CheckSquare, Plus, Briefcase,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { ClientAvatar } from '@/components/shared/ClientAvatar';
import { MatterDialog } from '@/components/matters/MatterDialog';
import { useClients } from '@/hooks/useClients';
import { useMatters } from '@/hooks/useMatters';
import type { Task } from '@/types/legal';
import type { MatterInput } from '@/lib/validation/legal';

export default function MatterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { clients, getClient } = useClients();
  const { getMatter, updateMatter } = useMatters();

  const matter = getMatter(id ?? '');
  const client = matter ? getClient(matter.clientId) : undefined;

  const [editOpen, setEditOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  if (!matter) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <Briefcase className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Matter not found.</p>
        <Button variant="outline" onClick={() => navigate('/matters')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Matters
        </Button>
      </div>
    );
  }

  const today = new Date();
  const overdue = matter.status !== 'Closed' && isAfter(today, parseISO(matter.dueDate));

  const completedCount = tasks.filter((t) => t.completed).length;

  function handleSave(data: MatterInput) {
    const tags = data.tags
      ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    updateMatter({ ...matter, ...data, tags });
  }

  function addTask() {
    if (!newTaskTitle.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        matterId: matter.id,
        title: newTaskTitle.trim(),
        completed: false,
      },
    ]);
    setNewTaskTitle('');
  }

  function toggleTask(taskId: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top bar */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="outline" size="sm" onClick={() => navigate('/matters')}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{matter.title}</h1>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <StatusBadge status={matter.status} />
              <PriorityBadge priority={matter.priority} />
              <span className="text-sm text-muted-foreground">{matter.type}</span>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setEditOpen(true)}
          className="gap-2 shrink-0"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      </div>

      {matter.description && (
        <p className="text-muted-foreground">{matter.description}</p>
      )}

      {/* Two-column grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left column */}
        <div className="space-y-4">
          {/* Details card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Attorney:</span>
                <span className="font-medium">{matter.assignedAttorney}</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Due Date:</span>
                <span className={`font-medium ${overdue ? 'text-red-400' : ''}`}>
                  {format(parseISO(matter.dueDate), 'MMMM d, yyyy')}
                  {overdue && ' (Overdue)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Created:</span>
                <span>{format(parseISO(matter.createdAt), 'MMMM d, yyyy')}</span>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Progress</span>
                  <span className="font-medium text-foreground">{matter.progress}%</span>
                </div>
                <Progress value={matter.progress} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Client info card */}
          {client && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Client</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <ClientAvatar client={client} size="lg" />
                  <div>
                    <p className="font-semibold">{client.name}</p>
                    <p className="text-sm text-muted-foreground">{client.company}</p>
                    <p className="text-sm text-muted-foreground">{client.email}</p>
                    <p className="text-sm text-muted-foreground">{client.phone}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags card */}
          {matter.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {matter.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column — task checklist */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4" />
                Tasks
              </span>
              {tasks.length > 0 && (
                <span className="text-sm font-normal text-muted-foreground">
                  {completedCount} / {tasks.length} completed
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.length === 0 && (
              <p className="text-sm text-muted-foreground">No tasks yet. Add one below.</p>
            )}
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3">
                <Checkbox
                  id={task.id}
                  checked={task.completed}
                  onCheckedChange={() => toggleTask(task.id)}
                />
                <label
                  htmlFor={task.id}
                  className={`text-sm flex-1 cursor-pointer ${
                    task.completed ? 'line-through text-muted-foreground' : ''
                  }`}
                >
                  {task.title}
                </label>
              </div>
            ))}

            <div className="flex gap-2 pt-2">
              <Input
                placeholder="New task..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                className="h-8 text-sm"
              />
              <Button size="sm" onClick={addTask} className="gap-1 h-8">
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <MatterDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        editingMatter={matter}
        clients={clients}
        onSave={handleSave}
      />
    </div>
  );
}
