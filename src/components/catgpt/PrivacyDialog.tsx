import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/primitives';

export function PrivacyDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md' onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Privacy &amp; terms</DialogTitle>
          <DialogDescription>
            Last updated December 2026
          </DialogDescription>
        </DialogHeader>

        <DialogBody className='flex flex-col gap-4 text-xs leading-relaxed text-text-secondary'>
          <div className='flex flex-col gap-1.5 rounded-[10px] border border-border bg-background/60 px-3.5 py-3 text-text'>
            <div className='font-medium'>Your data never leaves your browser</div>
            <div className='font-medium'>No cookies or analytics</div>
          </div>

          <section className='flex flex-col gap-1'>
            <h3 className='font-medium text-text'>Local storage</h3>
            <p>
              Conversations, theme preferences, language choices, gallery entries, and account
              settings are stored solely in your browser&apos;s local storage. Clearing your site
              data or using Settings → Clear all removes everything immediately.
            </p>
          </section>

          <section className='flex flex-col gap-1'>
            <h3 className='font-medium text-text'>Tracking &amp; telemetry</h3>
            <p>
              This app does not set tracking cookies, run analytics scripts, or send prompts,
              uploads, or usage telemetry to any third-party server.
            </p>
          </section>

          <section className='flex flex-col gap-1'>
            <h3 className='font-medium text-text'>External media</h3>
            <p>
              When you generate an image in Image studio, your browser fetches a public image
              directly from the image provider.
            </p>
          </section>

          <section className='flex flex-col gap-1'>
            <h3 className='font-medium text-text'>Terms of use</h3>
            <p>
              CatGPT is provided as-is for personal enjoyment. No real payments are processed
              through the checkout screens.
            </p>
          </section>

          <Separator />

          <div className='text-center text-[11px] text-text-muted'>made by doruk</div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
