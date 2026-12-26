import { useEffect, useState } from 'react';
import { ListTodo, CheckCheck, Plus, RotateCw } from 'lucide-react';
import { useAppData } from '@/lib/data';
import { Card, CardContent, CardFooter } from '@/lib/ui/Card';
import { Input } from '@/lib/ui/Input';
import { Button } from '@/lib/ui/Button';
import { EmptyState } from '@/lib/ui/EmptyState';
import { CenteredSpinner } from '@/lib/ui/Spinner';
import { Alert, AlertTitle, AlertDescription } from '@/lib/ui/Alert';
import { cn } from '@/lib/cn';
import { TaskRow, type Task } from '@/components/TaskRow';

type Filter = 'all' | 'active' | 'done';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Done' },
];

const mockTasks: Task[] = [
  { id: 't1', title: 'Review pull request for onboarding flow', completed: false, completed_at: null, created_at: '2025-01-15T09:40:00Z' },
  { id: 't2', title: 'Write release notes for v1.4', completed: false, completed_at: null, created_at: '2025-01-15T09:10:00Z' },
  { id: 't3', title: 'Book dentist appointment', completed: false, completed_at: null, created_at: '2025-01-14T16:20:00Z' },
  { id: 't4', title: 'Reply to design feedback thread', completed: true, completed_at: '2025-01-14T15:00:00Z', created_at: '2025-01-14T11:00:00Z' },
  { id: 't5', title: 'Pick up groceries', completed: true, completed_at: '2025-01-13T18:30:00Z', created_at: '2025-01-13T08:00:00Z' },
  { id: 't6', title: 'Plan next week priorities', completed: false, completed_at: null, created_at: '2025-01-13T07:30:00Z' },
];

export function TaskList() {
  const { data, isLoading, error, refetch } = useAppData<Task[]>({
    key: 'tasks',
    mock: mockTasks,
    fetchLive: async () => {
      throw new Error('not wired yet');
    },
  }) as {
    data?: Task[];
    isLoading?: boolean;
    error?: unknown;
    refetch?: () => void;
  };

  const [tasks, setTasks] = useState<Task[]>([]);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    if (data) setTasks(data);
  }, [data]);

  const add = () => {
    const title = draft.trim();
    if (!title) return;
    const now = new Date().toISOString();
    setTasks((prev) => [
      { id: 'local-' + now, title, completed: false, completed_at: null, created_at: now },
      ...prev,
    ]);
    setDraft('');
  };

  const toggle = (task: Task) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? { ...t, completed: !t.completed, completed_at: !t.completed ? new Date().toISOString() : null }
          : t
      )
    );
  };

  const remove = (task: Task) => {
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
  };

  const remaining = tasks.filter((t) => !t.completed).length;
  const visible = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'active' ? !t.completed : t.completed
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-h1">Today</h1>
        <p className="text-body text-muted-foreground">Capture what matters and check it off.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        className="flex gap-2"
      >
        <Input
          placeholder="Add a task and press Enter"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="New task"
        />
        <Button type="submit" disabled={!draft.trim()}>
          <Plus size={16} />
          <span className="hidden sm:inline">Add</span>
        </Button>
      </form>

      <div className="flex items-center gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label="Filter tasks">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              'flex-1 rounded-md px-3 py-1.5 text-small transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              filter === f.id
                ? 'bg-surface-elevated text-foreground shadow-elev-1'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CenteredSpinner label="Loading tasks" />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Couldn't load tasks</AlertTitle>
          <AlertDescription>
            <div className="flex flex-col gap-3">
              <span>{error instanceof Error ? error.message : 'Something went wrong.'}</span>
              <div>
                <Button size="sm" variant="outline" onClick={() => refetch?.()}>
                  <RotateCw size={16} />
                  Retry
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={filter === 'done' ? <CheckCheck size={40} /> : <ListTodo size={40} />}
          title={
            filter === 'done'
              ? 'Nothing completed yet'
              : filter === 'active'
              ? 'All caught up'
              : 'No tasks yet'
          }
          description={
            filter === 'done'
              ? 'Completed tasks will show up here.'
              : filter === 'active'
              ? 'You have no active tasks. Add one above.'
              : 'Add your first task above to get started.'
          }
        />
      ) : (
        <Card className="animate-slide-up">
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {visible.map((t) => (
                <TaskRow key={t.id} task={t} onToggle={toggle} onDelete={remove} />
              ))}
            </ul>
          </CardContent>
          <CardFooter className="justify-between text-small text-muted-foreground">
            <span className="tabular-nums">
              {remaining} {remaining === 1 ? 'task' : 'tasks'} remaining
            </span>
            <span className="tabular-nums">{tasks.length} total</span>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
