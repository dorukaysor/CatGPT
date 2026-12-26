import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/utils';

export function Tooltip({
  content,
  shortcut,
  side = 'top',
  children,
  className,
}: {
  content: React.ReactNode;
  shortcut?: string;
  side?: 'top' | 'bottom' | 'right' | 'left';
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef<number | null>(null);

  const show = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), 320);
  };

  const hide = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setOpen(false);
  };

  React.useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const posClass = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  }[side];

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role='tooltip'
            initial={{ opacity: 0, y: side === 'top' ? 3 : side === 'bottom' ? -3 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'pointer-events-none absolute z-[var(--z-modal)] inline-flex items-center gap-1.5 whitespace-nowrap rounded-[7px] border border-border-strong bg-popover px-2 py-1 text-xs font-medium text-popover-foreground shadow-md',
              posClass,
            )}
          >
            <span>{content}</span>
            {shortcut && (
              <kbd className='rounded-[4px] border border-border bg-surface-raised px-1 py-px font-mono text-[10px] font-normal text-text-muted'>
                {shortcut}
              </kbd>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
