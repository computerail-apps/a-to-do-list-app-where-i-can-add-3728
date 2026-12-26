import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ListTodo, CheckCheck, Plus, RotateCw } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/lib/ui/Card';
import { Input } from '@/lib/ui/Input';
import { Button } from '@/lib/ui/Button';
import { EmptyState } from '@/lib/ui/EmptyState';
import { CenteredSpinner } from '@/lib/ui/Spinner';
import { Alert, AlertTitle, AlertDescription } from '@/lib/ui/Alert';
import { cn } from '@/lib/cn';
import { TaskRow, type Task } from '@/components/TaskRow';
import { fetchTasks, insertTask, setTaskCompleted, deleteTask } from '@/lib/tasks';

type Filter = 'all' | 'active' | 'done';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Done' },
];

export function TaskList({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const queryKey = ['tasks', userId];
  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: () => fetchTasks(userId),
  });

  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const invalidate = () => qc.invalidateQueries({ queryKey });

  const addMut = useMutation({
    mutationFn: (title: string) => insertTask(userId, title),
    onSuccess: () => {
      setDraft('');
      return invalidate();
    },
  });
  const toggleMut = useMutation({
    mutationFn: (task: Task) => setTaskCompleted(userId, task.id, !task.completed),
    onSuccess: invalidate,
  });
  const deleteMut = useMutation({
    mutationFn: (task: Task) => deleteTask(userId, task.id),
    onSuccess: invalidate,
  });

  const add = () => {
    const title = draft.trim();
    if (!title) return;
    addMut.mutate(title);
  };

  const tasks = data ?? [];
  const remaining = tasks.filter((t) => !t.completed).length;
  const visible = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'active' ? !t.completed : t.completed
  );
  const mutationError = addMut.error ?? toggleMut.error ?? deleteMut.error;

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
          disabled={addMut.isPending}
          aria-label="New task"
        />
        <Button type="submit" disabled={!draft.trim() || addMut.isPending}>
          <Plus size={16} />
          <span className="hidden sm:inline">Add</span>
        </Button>
      </form>

      {mutationError ? (
        <Alert variant="destructive">
          <AlertTitle>Action failed</AlertTitle>
          <AlertDescription>
            {mutationError instanceof Error ? mutationError.message : 'Something went wrong.'}
          </AlertDescription>
        </Alert>
      ) : null}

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
                <Button size="sm" variant="outline" onClick={() => refetch()}>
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
                <TaskRow
                  key={t.id}
                  task={t}
                  onToggle={(task) => toggleMut.mutate(task)}
                  onDelete={(task) => deleteMut.mutate(task)}
                />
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
