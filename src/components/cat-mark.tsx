import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface CatMarkProps {
  className?: string;
  size?: number;
  active?: boolean;
  /** Kept for backwards compatibility with callers passing strokeWidth */
  strokeWidth?: number;
}

const HEAD_PATH =
  'M6.2 14.4 C6.2 10.6 6.8 6.8 8.3 5.7 C9.6 4.7 12.1 7.2 13.7 9.4 C14.45 9.25 15.22 9.15 16 9.15 C16.78 9.15 17.55 9.25 18.3 9.4 C19.9 7.2 22.4 4.7 23.7 5.7 C25.2 6.8 25.8 10.6 25.8 14.4 C26.6 15.7 27 17.1 27 18.6 C27 23.6 22.2 27 16 27 C9.8 27 5 23.6 5 18.6 C5 17.1 5.4 15.7 6.2 14.4 Z';

const NOSE_PATH =
  'M14.55 20.55 C14.55 20.0 17.45 20.0 17.45 20.55 C17.45 21.4 16.52 22.25 16 22.25 C15.48 22.25 14.55 21.4 14.55 20.55 Z';

/**
 * Sculptural minimal CatGPT brand mark.
 * Solid monochrome silhouette with crisp cutout eyes and a terracotta nose accent.
 * Matches /public/favicon.svg.
 */
export function CatMark({ className, size = 24, active = false }: CatMarkProps) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox='0 0 32 32'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      aria-hidden='true'
      whileHover={{ y: -0.75, rotate: -2 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className={cn('shrink-0 text-text', className)}
    >
      <path d={HEAD_PATH} fill='currentColor' />

      {/* Expressive cutout eyes */}
      <motion.rect
        x='10.9'
        y='15.2'
        width='2.5'
        height='4.1'
        rx='1.25'
        fill='var(--surface)'
        animate={active ? { scaleY: [1, 0.14, 1] } : { scaleY: 1 }}
        transition={
          active
            ? { duration: 0.24, repeat: Infinity, repeatDelay: 2.1, ease: 'easeInOut' }
            : { duration: 0.15 }
        }
        style={{ transformOrigin: '12.15px 17.25px' }}
      />
      <motion.rect
        x='18.6'
        y='15.2'
        width='2.5'
        height='4.1'
        rx='1.25'
        fill='var(--surface)'
        animate={active ? { scaleY: [1, 0.14, 1] } : { scaleY: 1 }}
        transition={
          active
            ? { duration: 0.24, repeat: Infinity, repeatDelay: 2.1, ease: 'easeInOut' }
            : { duration: 0.15 }
        }
        style={{ transformOrigin: '19.85px 17.25px' }}
      />

      {/* Terracotta nose accent */}
      <path d={NOSE_PATH} fill='var(--accent-brand)' />
    </motion.svg>
  );
}
