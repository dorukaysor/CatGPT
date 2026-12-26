import { BookOpen, Code2, Compass, PenLine } from 'lucide-react';
import { motion } from 'motion/react';
import type { LanguagePack } from '@/lib/meow-generator';

const ICONS = {
  compass: Compass,
  pen: PenLine,
  book: BookOpen,
  code: Code2,
} as const;

interface SuggestionListProps {
  items: LanguagePack['suggestions'];
  onSelect: (prompt: string) => void;
}

/**
 * AI Element: Suggestion Chips
 * Calm hairline quick-start prompts with consistent 16px Lucide icons.
 */
export function SuggestionList({ items, onSelect }: SuggestionListProps) {
  return (
    <div className='flex flex-wrap items-center justify-center gap-2'>
      {items.map((item, i) => {
        const Icon = ICONS[item.icon];
        return (
          <motion.button
            key={item.label}
            type='button'
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.28,
              delay: 0.14 + i * 0.045,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={() => onSelect(item.prompt)}
            className='inline-flex h-8 cursor-pointer items-center gap-2 rounded-[9px] border border-border bg-surface px-3 text-xs font-medium text-text-secondary transition-[background-color,border-color,color,transform] duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] hover:border-border-strong hover:bg-surface-raised hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
          >
            <Icon className='size-3.5 text-text-muted' strokeWidth={1.5} />
            <span>{item.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
