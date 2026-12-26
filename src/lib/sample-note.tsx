import { useSyncExternalStore } from 'react';

// Which parts of the page show sample data right now (lib/data.ts reports it). A visitor must never take it for real.
const shown = new Set<string>();
const subs = new Set<() => void>();
export function showSample(id: string, on: boolean): void {
  if (on === shown.has(id)) return;
  if (on) shown.add(id); else shown.delete(id);
  subs.forEach((f) => f());
}
export function SampleNote() {
  const on = useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => shown.size > 0, () => false);
  if (!on) return null;
  return (
    <div role="status" data-sample-note style={{ position: 'fixed', left: '50%', bottom: 12, transform: 'translateX(-50%)', zIndex: 2147483000, maxWidth: 'calc(100vw - 24px)', padding: '8px 14px', borderRadius: 999, background: 'rgba(13,16,19,0.92)', color: '#fff', font: '500 13px/1.35 system-ui, sans-serif', textAlign: 'center', pointerEvents: 'none' }}>
      Preview with sample data. The figures shown aren't real.
    </div>
  );
}
