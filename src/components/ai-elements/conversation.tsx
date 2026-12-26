import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { ScrollProgressBar } from '@/components/animations/ScrollAnimator';
import { cn } from '@/lib/utils';

interface ConversationProps {
  children: React.ReactNode;
  scrollTriggerKey: string | number;
  isStreaming?: boolean;
  className?: string;
}

/**
 * AI Element: Conversation / Message Scroller
 * Smart auto-scroll that respects user reading position and reveals a
 * subtle ScrollProgressBar (from the repo's untouched animations folder)
 * plus a scroll-to-bottom button when scrolled up.
 */
export function Conversation({
  children,
  scrollTriggerKey,
  isStreaming = false,
  className,
}: ConversationProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const stickRef = React.useRef(true);
  const [showScrollButton, setShowScrollButton] = React.useState(false);
  const [isScrollable, setIsScrollable] = React.useState(false);

  const checkScroll = React.useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickRef.current = distance < 88;
    setShowScrollButton(distance > 180);
    setIsScrollable(el.scrollHeight > el.clientHeight + 40);
  }, []);

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = 'smooth') => {
    stickRef.current = true;
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' });
    setShowScrollButton(false);
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (stickRef.current) {
      el.scrollTop = el.scrollHeight;
    }
    setIsScrollable(el.scrollHeight > el.clientHeight + 40);
  }, [scrollTriggerKey, isStreaming]);

  return (
    <div className={cn('relative flex min-h-0 flex-1 flex-col', className)}>
      {isScrollable && (
        <ScrollProgressBar
          root={containerRef}
          thickness={2}
          trackOpacity={0.04}
          className='!absolute inset-x-0 top-0 z-10 !bg-accent-brand'
        />
      )}

      <div
        ref={containerRef}
        onScroll={checkScroll}
        className='cat-scroll flex-1 overflow-y-auto px-4 pt-6 pb-8 sm:px-6'
      >
        <div className='mx-auto flex w-full max-w-[720px] flex-col gap-6'>
          {children}
          <div ref={bottomRef} className='h-px w-full' />
        </div>
      </div>

      <AnimatePresence>
        {showScrollButton && (
          <motion.button
            type='button'
            aria-label='Scroll to latest message'
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => scrollToBottom('smooth')}
            className='absolute bottom-4 left-1/2 z-20 inline-flex h-8 w-8 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-surface text-text-secondary shadow-md transition-[color,background-color] duration-[140ms] hover:bg-surface-raised hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
          >
            <ArrowDown className='size-4' strokeWidth={1.5} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
