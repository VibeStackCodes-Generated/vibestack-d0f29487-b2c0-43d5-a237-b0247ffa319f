import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, Star, Trash2, Tag, Clock, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MoodSelector } from './MoodIcon';
import { MoodIcon } from './MoodIcon';
import type { JournalEntry } from '@/lib/journal-store';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface EntryEditorProps {
  entry: JournalEntry;
  onUpdate: (id: string, updates: Partial<JournalEntry>) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
}

export function EntryEditor({ entry, onUpdate, onDelete, onToggleFavorite, onBack }: EntryEditorProps) {
  const [title, setTitle] = useState(entry.title);
  const [content, setContent] = useState(entry.content);
  const [tagInput, setTagInput] = useState('');
  const [showMood, setShowMood] = useState(false);
  const [showTags, setShowTags] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setTitle(entry.title);
    setContent(entry.content);
  }, [entry.id]);

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      if (title !== entry.title || content !== entry.content) {
        onUpdate(entry.id, { title, content });
      }
    }, 500);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [title, content]);

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !entry.tags.includes(tag)) {
      onUpdate(entry.id, { tags: [...entry.tags, tag] });
    }
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    onUpdate(entry.id, { tags: entry.tags.filter(t => t !== tag) });
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 md:px-8 py-3 border-b border-border">
        <Button variant="ghost" size="sm" onClick={onBack} className="md:hidden -ml-2">
          <ArrowLeft size={18} />
        </Button>

        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock size={12} />
          <span>{format(new Date(entry.updatedAt), 'MMM d, yyyy · h:mm a')}</span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowMood(!showMood)}
            className="h-8 w-8"
          >
            {entry.mood ? <MoodIcon mood={entry.mood} size={16} /> : <Meh size={16} className="text-muted-foreground" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowTags(!showTags)}
            className="h-8 w-8"
          >
            <Hash size={16} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onToggleFavorite(entry.id)}
            className="h-8 w-8"
          >
            <Star size={16} className={entry.isFavorite ? 'fill-foreground' : ''} />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                <Trash2 size={16} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete "{entry.title || 'Untitled'}". This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(entry.id)}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Mood selector */}
      {showMood && (
        <div className="px-4 md:px-8 py-3 border-b border-border bg-secondary/30">
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground font-medium">Mood:</span>
            <MoodSelector
              value={entry.mood}
              onChange={(mood) => {
                onUpdate(entry.id, { mood: mood as JournalEntry['mood'] });
                setShowMood(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Tags */}
      {showTags && (
        <div className="px-4 md:px-8 py-3 border-b border-border bg-secondary/30">
          <div className="flex items-center gap-2 flex-wrap">
            {entry.tags.map(tag => (
              <Badge
                key={tag}
                variant="secondary"
                className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground font-mono text-xs"
                onClick={() => removeTag(tag)}
              >
                {tag} ×
              </Badge>
            ))}
            <Input
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTag()}
              placeholder="Add tag..."
              className="h-7 w-28 text-xs bg-transparent border-dashed"
            />
          </div>
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 lg:px-16 py-6 md:py-10">
        <div className="max-w-2xl mx-auto">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Untitled"
            className="w-full text-2xl md:text-3xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/40 mb-6"
          />
          <textarea
            ref={textareaRef}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Start writing..."
            className="w-full min-h-[60vh] text-base md:text-lg leading-relaxed bg-transparent border-none outline-none resize-none placeholder:text-muted-foreground/40"
          />
        </div>
      </div>

      {/* Bottom status bar */}
      <div className="flex items-center justify-between px-4 md:px-8 py-2 border-t border-border text-xs text-muted-foreground font-mono">
        <span>{wordCount} words · {charCount} characters</span>
        <span className="text-[10px] uppercase tracking-widest opacity-50">auto-saved</span>
      </div>
    </div>
  );
}

function Meh(props: { size: number; className?: string }) {
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="8" y1="15" x2="16" y2="15"/>
      <line x1="9" y1="9" x2="9.01" y2="9"/>
      <line x1="15" y1="9" x2="15.01" y2="9"/>
    </svg>
  );
}
