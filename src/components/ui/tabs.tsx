import * as React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface TabsContextValue {
  value: string;
  onValueChange: (val: string) => void;
  layoutId: string;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

export function Tabs({
  value,
  onValueChange,
  className,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const layoutId = React.useId();
  return (
    <TabsContext.Provider value={{ value, onValueChange, layoutId }}>
      <div className={cn('flex flex-col', className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role='tablist'
      className={cn(
        'inline-flex items-center gap-1 rounded-[10px] border border-border bg-surface-raised p-1',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) return null;
  const active = ctx.value === value;
  return (
    <button
      type='button'
      role='tab'
      aria-selected={active}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-3 py-1.5 text-xs font-medium whitespace-nowrap outline-none transition-[color] duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'text-text' : 'text-text-muted hover:text-text-secondary',
        className,
      )}
    >
      {active && (
        <motion.span
          layoutId={`tab-pill-${ctx.layoutId}`}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className='absolute inset-0 rounded-[7px] border border-border bg-surface shadow-sm'
        />
      )}
      <span className='relative z-10 inline-flex items-center gap-1.5'>{children}</span>
    </button>
  );
}

export function TabsContent({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(TabsContext);
  if (!ctx || ctx.value !== value) return null;
  return (
    <motion.div
      role='tabpanel'
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={cn('outline-none', className)}
    >
      {children}
    </motion.div>
  );
}
