import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Cpu } from 'lucide-react';
import { Progress } from '@/components/ui/primitives';
import { MODEL_MAP } from '@/lib/meow-generator';
import type { ModelId } from '@/lib/types';

/**
 * AI Element: Context Window Meter
 * Displays token allocation against the active model's context limit.
 */
export function ContextMeter({
  modelId,
  messageCount,
}: {
  modelId: ModelId;
  messageCount: number;
}) {
  const [open, setOpen] = React.useState(false);
  const model = MODEL_MAP[modelId];
  const limitK = model.maxCells;
  const totalTokens = messageCount * 184;
  const promptTokens = Math.round(totalTokens * 0.42);
  const completionTokens = totalTokens - promptTokens;
  const usedLabel =
    totalTokens >= 1000 ? `${(totalTokens / 1000).toFixed(1)}K` : String(totalTokens);
  const pct = Math.min(100, Number(((totalTokens / (limitK * 1000)) * 100).toFixed(1)));

  return (
    <div
      className='relative inline-flex'
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type='button'
        onClick={() => setOpen((v) => !v)}
        aria-label='Context window usage'
        className='inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-xs text-text-muted transition-[background-color,color] duration-[140ms] hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
      >
        <Cpu className='size-3.5' strokeWidth={1.5} />
        <span className='hidden font-mono text-[11px] tabular-nums sm:inline'>
          {usedLabel}/{limitK}K
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className='absolute right-0 top-full z-[var(--z-modal)] mt-1.5 w-60 rounded-[12px] border border-border-strong bg-popover p-3.5 text-popover-foreground shadow-md'
          >
            <div className='mb-2 flex items-center justify-between text-xs'>
              <span className='font-medium text-text'>Context window</span>
              <span className='font-mono text-[11px] text-text-muted tabular-nums'>
                {pct.toFixed(1)}%
              </span>
            </div>
            <Progress value={Math.max(messageCount > 0 ? 4 : 0, pct)} />
            <div className='mt-3 flex flex-col gap-1.5 text-[11.5px]'>
              <div className='flex items-center justify-between text-text-secondary'>
                <span>Input tokens</span>
                <span className='font-mono tabular-nums'>{promptTokens.toLocaleString()}</span>
              </div>
              <div className='flex items-center justify-between text-text-secondary'>
                <span>Output tokens</span>
                <span className='font-mono tabular-nums'>{completionTokens.toLocaleString()}</span>
              </div>
              <div className='flex items-center justify-between text-text-secondary'>
                <span>Limit</span>
                <span className='font-mono tabular-nums'>{limitK}K tokens</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
