import { Toaster as SonnerToaster } from 'sonner';

export function Toaster({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <SonnerToaster
      theme={theme}
      position='bottom-center'
      offset={20}
      toastOptions={{
        style: {
          background: 'var(--popover)',
          color: 'var(--popover-foreground)',
          border: '1px solid var(--border-strong)',
          borderRadius: '10px',
          boxShadow: 'var(--shadow-md)',
          fontFamily: 'var(--font-sans)',
          fontSize: '13px',
        },
      }}
    />
  );
}
