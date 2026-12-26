import { Nav } from '@/lib/ui/Nav';
import { Container } from '@/lib/ui/Container';
import { CheckCircle2 } from 'lucide-react';
import { TaskList } from '@/components/TaskList';

export default function App() {
  return (
    <div className="min-h-screen">
      <Nav
        brand={
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 size={20} />
            Taskly
          </span>
        }
      />
      <main className="py-8 md:py-12">
        <Container>
          <div className="mx-auto max-w-xl animate-in">
            <TaskList />
          </div>
        </Container>
      </main>
    </div>
  );
}
