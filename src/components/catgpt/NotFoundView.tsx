import * as React from 'react';
import { ArrowLeft } from 'lucide-react';
import TechText from '@/components/animations/TechText';
import { CatMark } from '@/components/cat-mark';

interface NotFoundViewProps {
  homeHref: string;
}

export function NotFoundView({ homeHref }: NotFoundViewProps) {
  const [accentColor, setAccentColor] = React.useState('#c96442');

  // Resolve CSS variable for HTML Canvas (which cannot parse var(--...)) and keep synced with theme changes
  React.useEffect(() => {
    const syncColors = () => {
      const val = getComputedStyle(document.documentElement)
        .getPropertyValue('--accent-brand')
        .trim();
      if (val) setAccentColor(val);
    };
    syncColors();

    const observer = new MutationObserver(syncColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  const handleGoBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.history.length > 1 &&
      document.referrer.startsWith(window.location.origin)
    ) {
      e.preventDefault();
      window.history.back();
    }
  };

  return (
    <main className='relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-12 text-text'>
      {/* Quiet top-left brand link */}
      <a
        href={homeHref}
        className='absolute left-5 top-5 inline-flex items-center gap-2 rounded-[8px] px-2 py-1.5 text-[15px] font-medium tracking-[-0.01em] text-text transition-colors duration-[140ms] hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-ring'
      >
        <CatMark size={20} />
        <span>CatGPT</span>
      </a>

      <div className='flex w-full max-w-2xl flex-col items-center text-center'>
        {/* Interactive TechText 404 */}
        <div className='h-[180px] w-full sm:h-[220px]'>
          <TechText
            text='404'
            fontFamily='Outfit , system-ui, sans-serif'
            fontWeight={600}
            fontSize={210}
            letterSpacing={-0.02}
            color='currentColor'
            accentColor={accentColor}
            align='center'
            reach={180}
            softness={0.72}
            dashLength={5}
            dashGap={3}
            strokeWidth={1.6}
            lineStyle='dashed'
            reveal='letter'
            specks={28}
            selection
            labels
            draggable
            bounce={0.42}
            sweep
            speed={0.95}
            clickKick
            intro='metrics'
            introDuration={1.4}
            className='h-full w-full text-text'
          />
        </div>

        <h1 className='mt-2 text-lg font-medium tracking-[-0.01em] text-text sm:text-xl'>
          This page doesn&apos;t exist
        </h1>

        <a
          href={homeHref}
          onClick={handleGoBack}
          className='mt-5 inline-flex h-9 items-center gap-2 rounded-[10px] border border-border-strong bg-surface px-4 text-sm font-medium text-text shadow-sm transition-[background-color,border-color,transform] duration-[150ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-ring'
        >
          <ArrowLeft className='size-4 text-text-secondary' strokeWidth={1.6} />
          <span>Go Back</span>
        </a>
      </div>
    </main>
  );
}
