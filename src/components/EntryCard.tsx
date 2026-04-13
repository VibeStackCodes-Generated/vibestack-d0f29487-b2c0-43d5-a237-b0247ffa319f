import { format } from 'date-fns';
import { Star, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { MoodIcon } from './MoodIcon';
import type { JournalEntry } from '@/lib/journal-store';

interface EntryCardProps {
  entry: JournalEntry;
  isActive: boolean;
  onClick: () => void;
}

export function EntryCard({ entry, isActive, onClick }: EntryCardProps) {
  const preview = entry.content.slice(0, 120).replace(/\n/g, ' ');

  return (
    <Card
      onClick={onClick}
      className={`cursor-pointer p-4 transition-all duration-200 border ${
        isActive
          ? 'border-foreground bg-secondary shadow-sm'
          : 'border-transparent hover:border-border hover:bg-secondary/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <h3 className="font-semibold text-sm leading-tight line-clamp-1 flex-1">
          {entry.title || 'Untitled'}
        </h3>
        {entry.isFavorite && (
          <Star size={14} className="fill-foreground text-foreground shrink-0 mt-0.5" />
        )}
      </div>

      <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
        {preview}...
      </p>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock size={12} />
          {format(new Date(entry.createdAt), 'MMM d')}
        </span>
        <MoodIcon mood={entry.mood} size={14} />
        <span>{entry.wordCount} words</span>
        {entry.tags.length > 0 && (
          <span className="ml-auto font-mono text-[10px] uppercase tracking-wider opacity-60">
            {entry.tags[0]}
          </span>
        )}
      </div>
    </Card>
  );
}
