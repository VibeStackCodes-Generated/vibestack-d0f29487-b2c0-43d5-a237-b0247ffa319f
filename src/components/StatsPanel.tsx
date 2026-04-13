import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { BookOpen, Star, Flame, PenLine } from 'lucide-react';
import type { JournalEntry } from '@/lib/journal-store';

export function StatsPanel({ entries }: { entries: JournalEntry[] }) {
  const stats = useMemo(() => {
    const totalWords = entries.reduce((sum, e) => sum + e.wordCount, 0);
    const favorites = entries.filter(e => e.isFavorite).length;
    const avgWords = entries.length > 0 ? Math.round(totalWords / entries.length) : 0;

    // Calculate streak
    const dates = [...new Set(entries.map(e =>
      new Date(e.createdAt).toDateString()
    ))].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let streak = 0;
    const today = new Date();
    for (let i = 0; i < dates.length; i++) {
      const expected = new Date(today);
      expected.setDate(expected.getDate() - i);
      if (dates[i] === expected.toDateString()) {
        streak++;
      } else {
        break;
      }
    }

    return { totalEntries: entries.length, totalWords, favorites, avgWords, streak };
  }, [entries]);

  const statItems = [
    { icon: BookOpen, label: 'Entries', value: stats.totalEntries },
    { icon: PenLine, label: 'Total Words', value: stats.totalWords.toLocaleString() },
    { icon: Star, label: 'Favorites', value: stats.favorites },
    { icon: Flame, label: 'Day Streak', value: stats.streak },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {statItems.map(item => (
        <Card key={item.label} className="p-4 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <item.icon size={14} className="text-muted-foreground" />
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
              {item.label}
            </span>
          </div>
          <p className="text-2xl font-bold tabular-nums">{item.value}</p>
        </Card>
      ))}
    </div>
  );
}
