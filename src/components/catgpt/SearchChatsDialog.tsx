import * as React from 'react';
import { MessageSquare, Search } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/primitives';
import type { Chat } from '@/lib/types';
import { cn, formatRelativeTime, truncate } from '@/lib/utils';

interface SearchChatsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chats: Chat[];
  onSelectChat: (chatId: string) => void;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className='rounded-[3px] bg-accent-brand-soft px-0.5 text-text'>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function SearchChatsDialog({
  open,
  onOpenChange,
  chats,
  onSelectChat,
}: SearchChatsDialogProps) {
  const [query, setQuery] = React.useState('');
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...chats].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (chat) =>
        chat.title.toLowerCase().includes(q) ||
        chat.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [chats, query]);

  React.useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      onSelectChat(filtered[selectedIndex].id);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg' showCloseButton={false}>
        <div className='flex items-center gap-2.5 border-b border-border px-4 py-3'>
          <Search className='size-4 shrink-0 text-text-muted' strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Search conversations…'
            className='flex-1 bg-transparent text-sm text-text placeholder:text-text-muted focus:outline-none'
          />
          <Kbd>Esc</Kbd>
        </div>

        <div className='cat-scroll max-h-[340px] overflow-y-auto p-2'>
          {filtered.length === 0 ? (
            <div className='px-4 py-10 text-center text-xs text-text-muted'>
              No matching chats found
            </div>
          ) : (
            <div className='flex flex-col gap-0.5'>
              {filtered.map((chat, idx) => {
                const q = query.trim().toLowerCase();
                const matchedMsg = q
                  ? chat.messages.find((m) => m.content.toLowerCase().includes(q))
                  : undefined;
                const snippet = matchedMsg?.content ?? chat.messages[chat.messages.length - 1]?.content ?? '';
                const active = idx === selectedIndex;
                return (
                  <button
                    key={chat.id}
                    type='button'
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => {
                      onSelectChat(chat.id);
                      onOpenChange(false);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-start gap-2.5 rounded-[9px] px-3 py-2 text-left transition-[background-color] duration-[100ms]',
                      active ? 'bg-surface-raised text-text' : 'text-text-secondary hover:bg-surface-raised/60',
                    )}
                  >
                    <MessageSquare className='mt-0.5 size-4 shrink-0 text-text-muted' strokeWidth={1.5} />
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center justify-between gap-2'>
                        <span className='truncate text-sm font-medium text-text'>
                          {highlightMatch(chat.title, query)}
                        </span>
                        <span className='shrink-0 font-mono text-[10.5px] text-text-muted tabular-nums'>
                          {formatRelativeTime(chat.updatedAt)}
                        </span>
                      </div>
                      {snippet && (
                        <p className='truncate text-xs text-text-muted'>
                          {highlightMatch(truncate(snippet, 68), query)}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
