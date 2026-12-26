import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/primitives';

const SHORTCUTS = [
  { label: 'New chat', keys: ['⌘', 'N'] },
  { label: 'Search chats', keys: ['⌘', 'K'] },
  { label: 'Toggle sidebar', keys: ['⌘', 'B'] },
  { label: 'Temporary chat', keys: ['⌘', 'I'] },
  { label: 'Keyboard shortcuts', keys: ['⌘', '/'] },
  { label: 'Send message', keys: ['Enter'] },
  { label: 'New line', keys: ['Shift', 'Enter'] },
  { label: 'Close dialog / stop', keys: ['Esc'] },
];

export function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-sm' onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
        </DialogHeader>
        <DialogBody className='py-4'>
          <div className='flex flex-col divide-y divide-border'>
            {SHORTCUTS.map((row) => (
              <div key={row.label} className='flex items-center justify-between py-2.5 text-xs'>
                <span className='text-text-secondary'>{row.label}</span>
                <span className='inline-flex items-center gap-1'>
                  {row.keys.map((k) => (
                    <Kbd key={k}>{k}</Kbd>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
