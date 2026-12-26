import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  ChevronDown,
  FileText,
  ImagePlus,
  Mic,
  Paperclip,
  Plus,
  Square,
  X,
} from 'lucide-react';
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuTrigger,
} from '@/components/ui/menu';
import { Tooltip } from '@/components/ui/tooltip';
import { MODEL_MAP, MODELS } from '@/lib/meow-generator';
import type { Attachment, ModelId } from '@/lib/types';
import { cn, createId } from '@/lib/utils';

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (attachments: Attachment[]) => void;
  onStop?: () => void;
  onOpenVoice: () => void;
  modelId: ModelId;
  onModelChange: (id: ModelId) => void;
  placeholder?: string;
  isGenerating?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
}

/**
 * AI Element: Prompt Input Composer
 * Unified hairline surface with auto-growing textarea, attachment chips,
 * animated Model Selector (`@animate-ui/react` Menu), Voice button,
 * and morphing Send / Stop control.
 */
export function PromptInput({
  value,
  onChange,
  onSubmit,
  onStop,
  onOpenVoice,
  modelId,
  onModelChange,
  placeholder = 'Message CatGPT',
  isGenerating = false,
  disabled = false,
  autoFocus = false,
  className,
}: PromptInputProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = React.useState<Attachment[]>([]);
  const [focused, setFocused] = React.useState(false);

  const activeModel = MODEL_MAP[modelId];
  const canSend = (value.trim().length > 0 || attachments.length > 0) && !disabled;

  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const handleFiles = (files: FileList | null, kind: 'image' | 'file') => {
    if (!files || files.length === 0) return;
    const next: Attachment[] = Array.from(files)
      .slice(0, 4)
      .map((f) => ({
        id: createId('att'),
        name: f.name,
        type: kind === 'image' || f.type.startsWith('image/') ? 'image' : 'file',
        url: URL.createObjectURL(f),
        size: f.size,
      }));
    setAttachments((prev) => [...prev, ...next].slice(0, 4));
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const triggerSubmit = () => {
    if (isGenerating || !canSend) return;
    onSubmit(attachments);
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      triggerSubmit();
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <input
        ref={imageInputRef}
        type='file'
        accept='image/*'
        multiple
        className='hidden'
        onChange={(e) => {
          handleFiles(e.target.files, 'image');
          e.target.value = '';
        }}
      />
      <input
        ref={fileInputRef}
        type='file'
        multiple
        className='hidden'
        onChange={(e) => {
          handleFiles(e.target.files, 'file');
          e.target.value = '';
        }}
      />

      <div
        className={cn(
          'flex flex-col rounded-[16px] border bg-surface transition-[border-color,box-shadow] duration-[160ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
          focused ? 'border-border-strong shadow-sm' : 'border-border',
        )}
      >
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className='overflow-hidden'
            >
              <div className='flex flex-wrap gap-2 px-3.5 pt-3'>
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className='relative flex items-center gap-2 rounded-[9px] border border-border bg-surface-raised p-1.5 pr-2.5 text-xs text-text-secondary'
                  >
                    {att.type === 'image' ? (
                      <img
                        src={att.url}
                        alt={att.name}
                        className='h-8 w-8 rounded-[6px] object-cover'
                      />
                    ) : (
                      <span className='flex h-8 w-8 items-center justify-center rounded-[6px] bg-surface text-text-muted'>
                        <FileText className='size-4' strokeWidth={1.5} />
                      </span>
                    )}
                    <span className='max-w-[130px] truncate'>{att.name}</span>
                    <button
                      type='button'
                      onClick={() => removeAttachment(att.id)}
                      aria-label={`Remove ${att.name}`}
                      className='ml-0.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-text-muted hover:bg-border hover:text-text'
                    >
                      <X className='size-3' strokeWidth={1.6} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          autoFocus={autoFocus}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={isGenerating ? 'Generating…' : placeholder}
          className='cat-scroll max-h-[180px] min-h-[44px] w-full resize-none bg-transparent px-4 pt-3.5 pb-1.5 text-[15px] leading-relaxed text-text placeholder:text-text-muted focus:outline-none disabled:opacity-60'
        />

        <div className='flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1'>
          <div className='flex items-center gap-1'>
            <Menu
              side='top'
              align='start'
              size='sm'
              trigger={
                <button
                  type='button'
                  aria-label='Add attachment'
                  className='inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
                >
                  <Plus className='size-4' strokeWidth={1.6} />
                </button>
              }
            >
              <MenuGroup>
                <MenuLabel>Attach</MenuLabel>
                <MenuItem
                  icon={<ImagePlus className='size-4' strokeWidth={1.5} />}
                  description='JPG, PNG, or WebP'
                  onSelect={() => imageInputRef.current?.click()}
                >
                  Upload image
                </MenuItem>
                <MenuItem
                  icon={<Paperclip className='size-4' strokeWidth={1.5} />}
                  description='PDF, TXT, CSV, or docs'
                  onSelect={() => fileInputRef.current?.click()}
                >
                  Attach file
                </MenuItem>
              </MenuGroup>
            </Menu>

            <MenuRoot size='md'>
              <MenuTrigger className='h-8 gap-1 rounded-[8px] px-2 text-xs font-medium text-text-secondary hover:bg-sidebar-hover hover:text-text'>
                <span>{activeModel.name}</span>
                <ChevronDown className='size-3.5 text-text-muted' strokeWidth={1.5} />
              </MenuTrigger>
              <MenuContent side='top' align='start' width={264}>
                <MenuGroup>
                  <MenuLabel>Model</MenuLabel>
                  <MenuRadioGroup
                    value={modelId}
                    onValueChange={(val) => onModelChange(val as ModelId)}
                  >
                    {MODELS.map((m) => (
                      <MenuRadioItem
                        key={m.id}
                        value={m.id}
                        checkAnimation='draw'
                        description={m.description}
                      >
                        {m.name}
                      </MenuRadioItem>
                    ))}
                  </MenuRadioGroup>
                </MenuGroup>
              </MenuContent>
            </MenuRoot>
          </div>

          <div className='flex items-center gap-1.5'>
            <Tooltip content='Voice mode'>
              <button
                type='button'
                onClick={onOpenVoice}
                aria-label='Start voice mode'
                className='inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
              >
                <Mic className='size-4' strokeWidth={1.5} />
              </button>
            </Tooltip>

            <AnimatePresence mode='wait' initial={false}>
              {isGenerating ? (
                <motion.button
                  key='stop'
                  type='button'
                  aria-label='Stop generating'
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  onClick={onStop}
                  className='btn-primary-highlight inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] bg-primary text-primary-foreground transition-[background-color,transform] duration-[140ms] active:scale-95 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-ring'
                >
                  <Square className='size-3.5 fill-current' strokeWidth={1.5} />
                </motion.button>
              ) : (
                <motion.button
                  key='send'
                  type='button'
                  aria-label='Send message'
                  disabled={!canSend}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  onClick={triggerSubmit}
                  className={cn(
                    'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] transition-[background-color,color,opacity,transform] duration-[140ms] active:scale-95 focus-visible:outline-2 focus-visible:outline-ring',
                    canSend
                      ? 'btn-primary-highlight bg-primary text-primary-foreground hover:bg-primary-hover'
                      : 'cursor-not-allowed bg-surface-raised text-text-muted opacity-65',
                  )}
                >
                  <ArrowUp className='size-4' strokeWidth={1.75} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
