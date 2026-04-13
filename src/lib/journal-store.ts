import { useState, useEffect, useCallback } from 'react';

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  mood?: 'great' | 'good' | 'neutral' | 'low' | 'rough';
  tags: string[];
  wordCount: number;
  isFavorite: boolean;
}

const STORAGE_KEY = 'monochrome-journal-entries';

const sampleEntries: JournalEntry[] = [
  {
    id: '1',
    title: 'Morning Reflections',
    content: 'Woke up early today to the sound of rain against the window. There\'s something deeply calming about mornings like these — the world feels quieter, more honest. I made coffee and sat by the window for twenty minutes before doing anything else.\n\nI\'ve been thinking about how much of our lives we spend rushing. Not just physically, but mentally. Always planning the next thing, worrying about tomorrow. Today I want to practice being here. Just here.\n\nThe rain stopped around 8am and the sun broke through. Everything outside looked washed clean. Fresh. Maybe that\'s what I need too — to let the rain come, and trust that clarity follows.',
    createdAt: '2026-04-13T07:30:00Z',
    updatedAt: '2026-04-13T07:45:00Z',
    mood: 'good',
    tags: ['morning', 'mindfulness'],
    wordCount: 127,
    isFavorite: true
  },
  {
    id: '2',
    title: 'On Creative Block',
    content: 'Hit a wall with the project today. Stared at the screen for an hour and nothing came. It\'s frustrating because I know the ideas are in there somewhere — they\'re just hiding behind a fog of self-doubt and overthinking.\n\nRead an interview with a sculptor who said she doesn\'t wait for inspiration. She just starts chipping away at the stone and lets the form reveal itself. Maybe that\'s the lesson: stop waiting for the perfect idea and start with an imperfect one.\n\nWent for a walk after lunch. By the time I got back, I had three new ideas. Movement unlocks something that sitting still can\'t.',
    createdAt: '2026-04-12T14:20:00Z',
    updatedAt: '2026-04-12T15:00:00Z',
    mood: 'neutral',
    tags: ['creativity', 'work'],
    wordCount: 131,
    isFavorite: false
  },
  {
    id: '3',
    title: 'Dinner with Old Friends',
    content: 'Met up with Sarah and Marcus tonight at that little Italian place on 5th. We hadn\'t all been together in almost a year, and yet within five minutes it felt like no time had passed at all. That\'s the mark of real friendship, I think — the ability to pick up exactly where you left off.\n\nWe talked about everything and nothing. Marcus is moving to Portland. Sarah got promoted. I told them about the journal and they both laughed and said it was "very me." They\'re not wrong.\n\nWalked home through the park afterward. The city was beautiful tonight — all amber streetlights and long shadows. Grateful for evenings like this.',
    createdAt: '2026-04-11T21:00:00Z',
    updatedAt: '2026-04-11T21:30:00Z',
    mood: 'great',
    tags: ['friends', 'gratitude'],
    wordCount: 134,
    isFavorite: true
  },
  {
    id: '4',
    title: 'The Weight of Small Decisions',
    content: 'Spent way too long today deciding between two nearly identical options for something that ultimately doesn\'t matter much. It made me realize how much energy I waste on small decisions.\n\nI read somewhere that decision fatigue is real — that every choice we make depletes a finite resource. The most productive people automate their small decisions so they can focus their energy on the ones that matter.\n\nStarting tomorrow, I\'m going to try a "two-minute rule" for decisions: if it won\'t matter in two years, spend no more than two minutes deciding.',
    createdAt: '2026-04-10T16:45:00Z',
    updatedAt: '2026-04-10T17:00:00Z',
    mood: 'neutral',
    tags: ['productivity', 'self-improvement'],
    wordCount: 112,
    isFavorite: false
  },
  {
    id: '5',
    title: 'A Difficult Conversation',
    content: 'Had to have a tough talk with a colleague today about a project that isn\'t going well. I\'d been putting it off for weeks, which only made it harder.\n\nBut here\'s the thing — it went better than I expected. They appreciated the honesty. We came up with a plan together. The anxiety beforehand was ten times worse than the actual conversation.\n\nNote to self: the conversations you avoid are usually the ones you need most.',
    createdAt: '2026-04-09T18:30:00Z',
    updatedAt: '2026-04-09T18:45:00Z',
    mood: 'low',
    tags: ['work', 'growth'],
    wordCount: 95,
    isFavorite: false
  }
];

function loadEntries(): JournalEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load entries:', e);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleEntries));
  return sampleEntries;
}

function saveEntries(entries: JournalEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function useJournalStore() {
  const [entries, setEntries] = useState<JournalEntry[]>(() => loadEntries());

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  const addEntry = useCallback((entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt' | 'wordCount'>) => {
    const now = new Date().toISOString();
    const wordCount = entry.content.trim().split(/\s+/).filter(Boolean).length;
    const newEntry: JournalEntry = {
      ...entry,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      createdAt: now,
      updatedAt: now,
      wordCount,
    };
    setEntries(prev => [newEntry, ...prev]);
    return newEntry;
  }, []);

  const updateEntry = useCallback((id: string, updates: Partial<Omit<JournalEntry, 'id' | 'createdAt'>>) => {
    setEntries(prev => prev.map(e => {
      if (e.id !== id) return e;
      const updated = { ...e, ...updates, updatedAt: new Date().toISOString() };
      if (updates.content !== undefined) {
        updated.wordCount = updates.content.trim().split(/\s+/).filter(Boolean).length;
      }
      return updated;
    }));
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setEntries(prev => prev.map(e =>
      e.id === id ? { ...e, isFavorite: !e.isFavorite, updatedAt: new Date().toISOString() } : e
    ));
  }, []);

  return { entries, addEntry, updateEntry, deleteEntry, toggleFavorite };
}
