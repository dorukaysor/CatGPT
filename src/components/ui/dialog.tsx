import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className='fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 sm:p-6'
          role='dialog'
          aria-modal='true'
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE }}
            onClick={() => onOpenChange(false)}
            className='absolute inset-0 bg-overlay'
          />
          {children}
        </div>
      )}
    </AnimatePresence>
  );
}

export function DialogContent({
  className,
  children,
  onClose,
  showCloseButton = true,
  hideClose,
}: {
  className?: string;
  children: React.ReactNode;
  onClose?: () => void;
  showCloseButton?: boolean;
  hideClose?: boolean;
}) {
  const displayClose = showCloseButton && !hideClose && Boolean(onClose);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.985 }}
      transition={{ duration: 0.22, ease: EASE }}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        'relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-[16px] border border-border-strong bg-surface text-text shadow-lg',
        className,
      )}
    >
      {displayClose && (
        <button
          type='button'
          onClick={onClose}
          aria-label='Close'
          className='absolute right-3 top-3 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-text-muted transition-[color,background-color] duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
        >
          <X className='size-4' strokeWidth={1.5} />
        </button>
      )}
      {children}
    </motion.div>
  );
}

export function DialogHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex flex-col gap-1 border-b border-border px-6 py-4', className)}>
      {children}
    </div>
  );
}

export function DialogTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h2 className={cn('text-base font-medium leading-tight text-text', className)}>{children}</h2>
  );
}

export function DialogDescription({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <p className={cn('text-xs leading-relaxed text-text-muted', className)}>{children}</p>;
}

export function DialogBody({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn('cat-scroll flex-1 overflow-y-auto px-6 py-5', className)}>{children}</div>;
}

export function DialogFooter({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-2 border-t border-border bg-surface px-6 py-3.5',
        className,
      )}
    >
      {children}
    </div>
  );
}
