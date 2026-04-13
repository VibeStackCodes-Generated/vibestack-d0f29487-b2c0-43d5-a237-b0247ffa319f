import { Smile, Meh, Frown, Heart, CloudRain } from 'lucide-react';

const moodConfig = {
  great: { icon: Heart, label: 'Great' },
  good: { icon: Smile, label: 'Good' },
  neutral: { icon: Meh, label: 'Neutral' },
  low: { icon: Frown, label: 'Low' },
  rough: { icon: CloudRain, label: 'Rough' },
};

export function MoodIcon({ mood, size = 16 }: { mood?: string; size?: number }) {
  if (!mood || !(mood in moodConfig)) return null;
  const config = moodConfig[mood as keyof typeof moodConfig];
  const Icon = config.icon;
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground" title={config.label}>
      <Icon size={size} />
    </span>
  );
}

export function MoodSelector({ value, onChange }: { value?: string; onChange: (mood: string) => void }) {
  return (
    <div className="flex items-center gap-1">
      {Object.entries(moodConfig).map(([key, config]) => {
        const Icon = config.icon;
        const isActive = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`p-2 rounded-lg transition-all duration-200 ${
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            }`}
            title={config.label}
          >
            <Icon size={18} />
          </button>
        );
      })}
    </div>
  );
}
