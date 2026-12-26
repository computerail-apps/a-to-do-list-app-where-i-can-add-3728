import { supabase } from '@/lib/supabase';
import type { Task } from '@/components/TaskRow';

const TABLE = 'a_to_do_list_a_g90efcd7a_tasks';
const COLUMNS = 'id,title,completed,completed_at,created_at';

export async function fetchTasks(userId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Task[];
}

export async function insertTask(userId: string, title: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .insert({ user_id: userId, title, completed: false, completed_at: null });
  if (error) throw new Error(error.message);
}

export async function setTaskCompleted(userId: string, id: string, completed: boolean): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .update({ completed, completed_at: completed ? new Date().toISOString() : null })
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function deleteTask(userId: string, id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id).eq('user_id', userId);
  if (error) throw new Error(error.message);
}
