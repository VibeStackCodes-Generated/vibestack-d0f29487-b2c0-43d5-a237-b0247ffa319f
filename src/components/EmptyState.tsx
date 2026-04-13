import { PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8">
      <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-6">
        <PenLine size={28} className="text-muted-foreground" />
      </div>
      <h2 className="text-xl font-bold mb-2">Select an entry</h2>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs">
        Choose a journal entry from the sidebar, or start a new one.
      </p>
      <Button onClick={onNew} className="gap-2">
        <PenLine size={16} />
        New Entry
      </Button>
    </div>
  );
}
