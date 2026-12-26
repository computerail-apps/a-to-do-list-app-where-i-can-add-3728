import { Trash2, Check } from 'lucide-react';
import { Button } from '@/lib/ui/Button';
import { cn } from '@/lib/cn';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
}

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskRow({ task, onToggle, onDelete }: Props) {
  return (
    <li className="group flex items-center gap-3 px-4 py-3 transition-colors duration-150 ease-out hover:bg-muted/40">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={task.completed ? 'Mark as active' : 'Mark as done'}
        onClick={() => onToggle(task)}
        className={cn(
          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          task.completed
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border hover:border-primary'
        )}
      >
        {task.completed ? <Check size={12} /> : null}
      </button>
      <span
        className={cn(
          'flex-1 break-words text-body',
          task.completed && 'text-muted-foreground line-through'
        )}
      >
        {task.title}
      </span>
      <Button
        variant="ghost"
        size="sm"
        aria-label={'Delete ' + task.title}
        onClick={() => onDelete(task)}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2 size={16} />
      </Button>
    </li>
  );
}
