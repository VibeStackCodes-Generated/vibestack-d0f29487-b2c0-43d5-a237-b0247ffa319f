import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Sun, Moon, BarChart3, SlidersHorizontal, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { EntryCard } from '@/components/EntryCard';
import { EntryEditor } from '@/components/EntryEditor';
import { EmptyState } from '@/components/EmptyState';
import { useJournalStore } from '@/lib/journal-store';
import { useDarkMode } from '@/hooks/use-dark-mode';
import { motion, AnimatePresence } from 'framer-motion';

export default function Index() {
  const { entries, addEntry, updateEntry, deleteEntry, toggleFavorite } = useJournalStore();
  const { isDark, toggle: toggleDark } = useDarkMode();
  const navigate = useNavigate();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  const filteredEntries = useMemo(() => {
    let result = entries;
    if (filterFavorites) {
      result = result.filter(e => e.isFavorite);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.tags.some(t => t.includes(q))
      );
    }
    return result;
  }, [entries, search, filterFavorites]);

  const activeEntry = entries.find(e => e.id === activeId);

  const handleNew = () => {
    const entry = addEntry({
      title: '',
      content: '',
      tags: [],
      isFavorite: false,
    });
    setActiveId(entry.id);
  };

  const handleDelete = (id: string) => {
    deleteEntry(id);
    setActiveId(null);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-foreground rounded-lg flex items-center justify-center">
            <span className="text-background font-bold text-sm">M</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight hidden sm:block">Monochrome</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/stats')}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <BarChart3 size={16} />
            <span className="hidden sm:inline">Stats</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDark}
            className="h-8 w-8"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </Button>
          <Button onClick={handleNew} size="sm" className="gap-2">
            <Plus size={16} />
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <AnimatePresence mode="wait">
          {(showSidebar || !activeEntry) && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`${
                activeEntry ? 'hidden md:flex' : 'flex'
              } flex-col w-full md:w-80 lg:w-96 border-r border-border shrink-0`}
            >
              {/* Search & Filter */}
              <div className="p-3 space-y-2">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search entries..."
                    className="pl-9 h-9 text-sm bg-secondary/50 border-transparent focus:border-border"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={filterFavorites ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setFilterFavorites(!filterFavorites)}
                    className="h-7 text-xs gap-1"
                  >
                    <Star size={12} className={filterFavorites ? 'fill-current' : ''} />
                    Favorites
                  </Button>
                  <span className="text-xs text-muted-foreground ml-auto font-mono">
                    {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>
              </div>

              <Separator />

              {/* Entry list */}
              <ScrollArea className="flex-1">
                <div className="p-2 space-y-1">
                  {filteredEntries.length === 0 ? (
                    <div className="text-center py-12 text-sm text-muted-foreground">
                      {search ? 'No entries match your search.' : 'No entries yet. Start writing!'}
                    </div>
                  ) : (
                    filteredEntries.map(entry => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        isActive={entry.id === activeId}
                        onClick={() => setActiveId(entry.id)}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Editor */}
        <main className={`flex-1 ${
          !activeEntry ? 'hidden md:flex' : 'flex'
        }`}>
          {activeEntry ? (
            <div className="flex-1">
              <EntryEditor
                key={activeEntry.id}
                entry={activeEntry}
                onUpdate={updateEntry}
                onDelete={handleDelete}
                onToggleFavorite={toggleFavorite}
                onBack={() => setActiveId(null)}
              />
            </div>
          ) : (
            <EmptyState onNew={handleNew} />
          )}
        </main>
      </div>
    </div>
  );
}
