import * as React from 'react';
import { BookOpen, ChevronDown } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { HoverCard } from '@/components/ui/hover-card';
import type { SourceItem } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * AI Element: Sources & Inline Citation HoverCard
 * Completely fictional academic citations for deadpan comedic effect.
 */
export function Sources({ sources }: { sources: SourceItem[] }) {
  const [open, setOpen] = React.useState(false);
  if (sources.length === 0) return null;

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex flex-wrap items-center gap-1.5'>
        <Collapsible open={open} onOpenChange={setOpen} className='w-auto'>
          <CollapsibleTrigger className='inline-flex items-center gap-1.5 rounded-[7px] border border-border bg-surface px-2 py-1 text-xs font-medium text-text-secondary transition-[background-color,color] duration-[140ms] hover:bg-surface-raised hover:text-text'>
            <BookOpen className='size-3.5 text-text-muted' strokeWidth={1.5} />
            <span className='tabular-nums'>
              {sources.length} {sources.length === 1 ? 'source' : 'sources'}
            </span>
            <ChevronDown
              className={cn(
                'size-3 text-text-muted transition-transform duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                open && 'rotate-180',
              )}
              strokeWidth={1.5}
            />
          </CollapsibleTrigger>

          <CollapsibleContent className='pt-2'>
            <div className='grid gap-1.5 sm:grid-cols-2'>
              {sources.map((src, i) => (
                <div
                  key={src.id}
                  className='rounded-[9px] border border-border bg-surface px-3 py-2 text-xs'
                >
                  <div className='flex items-start gap-2'>
                    <span className='mt-px inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-surface-raised font-mono text-[10px] text-text-muted tabular-nums'>
                      {i + 1}
                    </span>
                    <div className='min-w-0 flex-1'>
                      <div className='truncate font-medium text-text'>{src.title}</div>
                      <div className='truncate text-[11px] text-text-muted'>
                        {src.publication} · {src.year}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {!open &&
          sources.map((src, i) => (
            <HoverCard
              key={src.id}
              align='start'
              trigger={
                <button
                  type='button'
                  className='inline-flex h-5 cursor-pointer items-center rounded-[5px] border border-border bg-surface px-1.5 font-mono text-[10.5px] text-text-muted tabular-nums transition-[color,background-color] duration-[140ms] hover:bg-surface-raised hover:text-text'
                >
                  {i + 1}
                </button>
              }
            >
              <div className='flex flex-col gap-1.5'>
                <div className='text-xs font-medium leading-snug text-text'>{src.title}</div>
                <div className='text-[11px] text-text-muted'>
                  {src.publication} · {src.year}
                </div>
                <p className='text-xs leading-relaxed text-text-secondary'>{src.excerpt}</p>
              </div>
            </HoverCard>
          ))}
      </div>
    </div>
  );
}
