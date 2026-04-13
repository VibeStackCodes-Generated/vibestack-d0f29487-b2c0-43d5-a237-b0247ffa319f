import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatsPanel } from '@/components/StatsPanel';
import { useJournalStore } from '@/lib/journal-store';
import { useDarkMode } from '@/hooks/use-dark-mode';
import { useMemo } from 'react';
import { format, subDays, isSameDay } from 'date-fns';
import { MoodIcon } from '@/components/MoodIcon';

export default function Stats() {
  const { entries } = useJournalStore();
  const { isDark, toggle: toggleDark } = useDarkMode();
  const navigate = useNavigate();

  // Activity heatmap data (last 30 days)
  const activityData = useMemo(() => {
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const count = entries.filter(e => isSameDay(new Date(e.createdAt), date)).length;
      days.push({ date, count });
    }
    return days;
  }, [entries]);

  // Mood distribution
  const moodData = useMemo(() => {
    const moods = { great: 0, good: 0, neutral: 0, low: 0, rough: 0 };
    entries.forEach(e => {
      if (e.mood && e.mood in moods) {
        moods[e.mood as keyof typeof moods]++;
      }
    });
    return Object.entries(moods).map(([mood, count]) => ({ mood, count }));
  }, [entries]);

  // Top tags
  const topTags = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    entries.forEach(e => e.tags.forEach(t => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    }));
    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [entries]);

  // Words per day (last 7 days)
  const wordsPerDay = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const words = entries
        .filter(e => isSameDay(new Date(e.createdAt), date))
        .reduce((sum, e) => sum + e.wordCount, 0);
      days.push({ day: format(date, 'EEE'), words });
    }
    return days;
  }, [entries]);

  const maxWords = Math.max(...wordsPerDay.map(d => d.words), 1);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="h-8 w-8">
            <ArrowLeft size={18} />
          </Button>
          <h1 className="text-lg font-bold tracking-tight">Statistics</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={toggleDark} className="h-8 w-8">
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
      </header>

      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Overview stats */}
        <StatsPanel entries={entries} />

        {/* Activity heatmap */}
        <Card className="p-6 border border-border">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Last 30 Days
          </h2>
          <div className="flex gap-1 flex-wrap">
            {activityData.map((day, i) => {
              const intensity = day.count === 0 ? 0 : Math.min(day.count / 3, 1);
              return (
                <div
                  key={i}
                  title={`${format(day.date, 'MMM d')}: ${day.count} entries`}
                  className="w-6 h-6 rounded-sm border border-border transition-colors"
                  style={{
                    backgroundColor: day.count === 0
                      ? 'transparent'
                      : isDark
                        ? `rgba(255,255,255,${0.15 + intensity * 0.7})`
                        : `rgba(0,0,0,${0.08 + intensity * 0.7})`,
                  }}
                />
              );
            })}
          </div>
        </Card>

        {/* Words per day bar chart */}
        <Card className="p-6 border border-border">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Words This Week
          </h2>
          <div className="flex items-end gap-2 h-32">
            {wordsPerDay.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] font-mono text-muted-foreground">
                  {day.words > 0 ? day.words : ''}
                </span>
                <div
                  className="w-full rounded-sm bg-foreground transition-all duration-500"
                  style={{ height: `${Math.max((day.words / maxWords) * 100, day.words > 0 ? 4 : 0)}%` }}
                />
                <span className="text-[10px] font-mono text-muted-foreground">{day.day}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mood distribution */}
          <Card className="p-6 border border-border">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Mood Distribution
            </h2>
            <div className="space-y-3">
              {moodData.map(({ mood, count }) => {
                const maxCount = Math.max(...moodData.map(m => m.count), 1);
                return (
                  <div key={mood} className="flex items-center gap-3">
                    <MoodIcon mood={mood} size={18} />
                    <span className="text-xs capitalize w-14">{mood}</span>
                    <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-foreground rounded-full transition-all duration-500"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Top tags */}
          <Card className="p-6 border border-border">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Top Tags
            </h2>
            {topTags.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tags yet.</p>
            ) : (
              <div className="space-y-2">
                {topTags.map(([tag, count]) => (
                  <div key={tag} className="flex items-center justify-between">
                    <span className="text-sm font-mono">#{tag}</span>
                    <span className="text-xs text-muted-foreground font-mono">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
