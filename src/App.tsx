import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Nav } from '@/lib/ui/Nav';
import { Container } from '@/lib/ui/Container';
import { Button } from '@/lib/ui/Button';
import { CenteredSpinner } from '@/lib/ui/Spinner';
import { CheckCircle2, LogOut } from 'lucide-react';
import { TaskList } from '@/components/TaskList';
import { AuthForm } from '@/components/AuthForm';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

const queryClient = new QueryClient();

function Shell() {
  const { session, loading } = useSession();
  return (
    <div className="min-h-screen">
      <Nav
        brand={
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 size={20} />
            Taskly
          </span>
        }
        actions={
          session ? (
            <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}>
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          ) : null
        }
      />
      <main className="py-8 md:py-12">
        <Container>
          <div className="mx-auto max-w-xl animate-in">
            {loading ? (
              <CenteredSpinner label="Loading" />
            ) : session ? (
              <TaskList userId={session.user.id} />
            ) : (
              <AuthForm />
            )}
          </div>
        </Container>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Shell />
    </QueryClientProvider>
  );
}
