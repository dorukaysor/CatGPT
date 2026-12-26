import * as React from 'react';
import { Brain, ChevronDown } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn, formatDuration } from '@/lib/utils';

interface ReasoningProps {
  steps: string[];
  durationMs: number;
  isStreaming?: boolean;
  defaultOpen?: boolean;
  visibleStepsCount?: number;
}

/**
 * AI Element: Reasoning / Chain of Thought
 * Collapsible deadpan feline inner monologue with live elapsed timer while thinking.
 */
export function Reasoning({
  steps,
  durationMs,
  isStreaming = false,
  defaultOpen = false,
  visibleStepsCount,
}: ReasoningProps) {
  const [open, setOpen] = React.useState(defaultOpen || isStreaming);
  const [elapsed, setElapsed] = React.useState(0);
  const prevStreaming = React.useRef(isStreaming);

  React.useEffect(() => {
    if (!isStreaming) return;
    const started = performance.now();
    const id = window.setInterval(() => {
      setElapsed(performance.now() - started);
    }, 100);
    return () => window.clearInterval(id);
  }, [isStreaming]);

  React.useEffect(() => {
    if (prevStreaming.current && !isStreaming && !defaultOpen) {
      setOpen(false);
    }
    prevStreaming.current = isStreaming;
  }, [isStreaming, defaultOpen]);

  const shownSteps =
    visibleStepsCount === undefined ? steps : steps.slice(0, Math.max(1, visibleStepsCount));

  const label = isStreaming
    ? `Thinking · ${formatDuration(elapsed)}`
    : `Thought for ${formatDuration(durationMs)}`;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className='w-fit max-w-full'>
      <CollapsibleTrigger className='group inline-flex items-center gap-1.5 rounded-[7px] py-1 pr-1.5 text-xs font-medium text-text-muted transition-[color] duration-[140ms] hover:text-text-secondary'>
        <Brain
          className={cn(
            'size-3.5 shrink-0',
            isStreaming ? 'text-accent-brand-ink' : 'text-text-muted',
          )}
          strokeWidth={1.5}
        />
        <span className='tabular-nums'>{label}</span>
        <ChevronDown
          className={cn(
            'size-3.5 text-text-muted transition-transform duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
            open && 'rotate-180',
          )}
          strokeWidth={1.5}
        />
      </CollapsibleTrigger>

      <CollapsibleContent className='pt-1.5 pb-1'>
        <ol className='ml-1.5 flex flex-col gap-1.5 border-l border-border-strong pl-3.5 text-xs leading-relaxed text-text-secondary'>
          {shownSteps.map((step, idx) => (
            <li key={`${idx}-${step}`} className='relative'>
              <span
                aria-hidden='true'
                className={cn(
                  'absolute -left-[18px] top-[7px] h-1.5 w-1.5 rounded-full',
                  isStreaming && idx === shownSteps.length - 1
                    ? 'bg-accent-brand'
                    : 'bg-border-strong',
                )}
              />
              {step}
            </li>
          ))}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  );
}
