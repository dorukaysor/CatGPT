import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap',
    'rounded-[10px] font-sans text-sm font-medium',
    'transition-[color,background-color,border-color,opacity,transform] duration-[150ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
    'active:scale-[0.98]',
    'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:pointer-events-none disabled:opacity-45 disabled:active:scale-100',
    'aria-disabled:pointer-events-none aria-disabled:opacity-45',
    '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    'cursor-pointer select-none',
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover btn-primary-highlight',
        accent: 'bg-accent text-accent-foreground hover:bg-accent-hover',
        outline:
          'border border-border-strong bg-transparent text-text hover:bg-surface-raised',
        secondary:
          'border border-border bg-surface text-text hover:bg-surface-raised',
        subtle:
          'bg-surface-raised text-text hover:bg-border',
        destructive:
          'bg-destructive text-destructive-foreground hover:opacity-90',
        ghost:
          'text-text-secondary hover:bg-sidebar-hover hover:text-text',
        link:
          'text-accent-brand-ink underline-offset-4 hover:underline active:scale-100',
      },
      size: {
        default: 'h-9 px-4',
        xs: 'h-7 gap-1 rounded-[7px] px-2.5 text-xs [&_svg]:size-3.5',
        sm: 'h-8 gap-1.5 rounded-[8px] px-3 text-xs [&_svg]:size-3.5',
        lg: 'h-11 rounded-[12px] px-5 text-sm',
        icon: 'h-9 w-9',
        'icon-xs': 'h-7 w-7 rounded-[7px] [&_svg]:size-3.5',
        'icon-sm': 'h-8 w-8 rounded-[8px] [&_svg]:size-4',
        'icon-lg': 'h-10 w-10 rounded-[10px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

// ---------------------------------------------------------------------------
// Helpers for the `render` prop
// ---------------------------------------------------------------------------

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const r of refs) {
      if (typeof r === 'function') r(node);
      else if (r) (r as React.MutableRefObject<T | null>).current = node;
    }
  };
}

/** React 19 keeps `ref` in props; React 18 keeps it on the element. */
function getElementRef(el: React.ReactElement): React.Ref<unknown> | undefined {
  const major = parseInt(React.version, 10);
  return major >= 19
    ? (el.props as { ref?: React.Ref<unknown> }).ref
    : (el as unknown as { ref?: React.Ref<unknown> }).ref;
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render a different element with the button's styles and props. */
  render?: React.ReactElement;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type, render, disabled, children, ...props }, ref) => {
    const childRef = render ? getElementRef(render) : undefined;
    const mergedRef = React.useMemo(() => mergeRefs<unknown>(ref, childRef), [ref, childRef]);

    const classes = cn(buttonVariants({ variant, size }), className);
    const dataAttrs = {
      'data-variant': variant ?? 'default',
      'data-size': size ?? 'default',
    };

    if (render && React.isValidElement(render)) {
      const rp = render.props as Record<string, unknown>;
      const sp = props as Record<string, unknown>;
      const merged: Record<string, unknown> = { ...sp, ...dataAttrs, ...rp };

      for (const key of Object.keys(sp)) {
        if (
          /^on[A-Z]/.test(key) &&
          typeof sp[key] === 'function' &&
          typeof rp[key] === 'function'
        ) {
          const spFn = sp[key] as (e: unknown) => void;
          const rpFn = rp[key] as (e: { defaultPrevented?: boolean }) => void;
          merged[key] = (e: { defaultPrevented?: boolean }) => {
            rpFn(e);
            if (!e?.defaultPrevented) spFn(e);
          };
        }
      }

      if (sp.style || rp.style) {
        merged.style = { ...(sp.style as object), ...(rp.style as object) };
      }

      if (disabled) {
        merged['aria-disabled'] = true;
        merged.tabIndex = -1;
        merged.onClick = (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
        };
      }

      return React.cloneElement(render, {
        ...merged,
        ref: mergedRef,
        className: cn(classes, rp.className as string | undefined),
        children: rp.children ?? children,
      } as Record<string, unknown>);
    }

    return (
      <button
        ref={ref}
        type={type ?? 'button'}
        disabled={disabled}
        {...dataAttrs}
        className={classes}
        {...props}
      >
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
