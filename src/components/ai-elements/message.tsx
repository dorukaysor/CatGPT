import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Mic,
  Pencil,
  RotateCw,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { CatMark } from '@/components/cat-mark';
import { Tooltip } from '@/components/ui/tooltip';
import { Reasoning } from './reasoning';
import { Sources } from './sources';
import type { BubbleStyle, Message } from '@/lib/types';
import { cn } from '@/lib/utils';

interface MessageItemProps {
  message: Message;
  bubbleStyle: BubbleStyle;
  isStreaming?: boolean;
  streamingReasoningSteps?: string[];
  streamingReasoningDone?: boolean;
  defaultReasoningOpen?: boolean;
  onCopy: (text: string) => void;
  onFeedback: (messageId: string, value: 'up' | 'down') => void;
  onRegenerate: (messageId: string) => void;
  onEditUserMessage?: (messageId: string, nextContent: string) => void;
  onShare: (text: string) => void;
  onSwitchVersion: (messageId: string, index: number) => void;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className='my-2 overflow-hidden rounded-[10px] border border-border bg-surface'>
      <div className='flex items-center justify-between border-b border-border bg-surface-raised/60 px-3 py-1.5'>
        <span className='font-mono text-[11px] text-text-muted'>{language || 'text'}</span>
        <button
          type='button'
          onClick={handleCopy}
          className='inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text'
        >
          {copied ? (
            <>
              <Check className='size-3 text-success' strokeWidth={1.75} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className='size-3' strokeWidth={1.5} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className='cat-scroll overflow-x-auto px-3.5 py-3 font-mono text-[12.5px] leading-relaxed text-text'>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderFormattedText(content: string) {
  const parts: React.ReactNode[] = [];
  const regex = /```(\w*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textChunk = content.slice(lastIndex, match.index).trim();
      if (textChunk) {
        parts.push(
          <p key={`t-${lastIndex}`} className='whitespace-pre-wrap'>
            {textChunk}
          </p>,
        );
      }
    }
    parts.push(<CodeBlock key={`c-${match.index}`} language={match[1]} code={match[2].trimEnd()} />);
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    const rest = content.slice(lastIndex).replace(/^\n+/, '');
    if (rest) {
      parts.push(
        <p key={`t-${lastIndex}`} className='whitespace-pre-wrap'>
          {rest}
        </p>,
      );
    }
  }

  return parts.length > 0 ? parts : <p className='whitespace-pre-wrap'>{content}</p>;
}

/**
 * AI Element: Message
 * Supports minimal editorial and bubble layouts, streaming caret, Reasoning,
 * Sources, version paging, and micro-interaction action buttons.
 */
export function MessageItem({
  message,
  bubbleStyle,
  isStreaming = false,
  streamingReasoningSteps,
  streamingReasoningDone = true,
  defaultReasoningOpen = false,
  onCopy,
  onFeedback,
  onRegenerate,
  onEditUserMessage,
  onShare,
  onSwitchVersion,
}: MessageItemProps) {
  const [copied, setCopied] = React.useState(false);
  const [regenSpin, setRegenSpin] = React.useState(0);
  const [editing, setEditing] = React.useState(false);
  const [editDraft, setEditDraft] = React.useState(message.content);

  React.useEffect(() => {
    setEditDraft(message.content);
  }, [message.content]);

  if (message.role === 'user') {
    const commitEdit = () => {
      const next = editDraft.trim();
      setEditing(false);
      if (next && next !== message.content) {
        onEditUserMessage?.(message.id, next);
      } else {
        setEditDraft(message.content);
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className='group flex w-full justify-end'
      >
        <div className={cn('flex flex-col items-end gap-1.5', editing ? 'w-full max-w-[540px]' : 'max-w-[82%] sm:max-w-[72%]')}>
          {message.attachments && message.attachments.length > 0 && (
            <div className='flex flex-wrap justify-end gap-2'>
              {message.attachments.map((att) =>
                att.type === 'image' ? (
                  <img
                    key={att.id}
                    src={att.url}
                    alt={att.name}
                    className='h-28 w-28 rounded-[12px] border border-border object-cover'
                  />
                ) : (
                  <div
                    key={att.id}
                    className='inline-flex items-center gap-2 rounded-[10px] border border-border bg-surface px-3 py-2 text-xs text-text-secondary'
                  >
                    <FileText className='size-4 text-text-muted' strokeWidth={1.5} />
                    <span className='max-w-[180px] truncate'>{att.name}</span>
                  </div>
                ),
              )}
            </div>
          )}

          {editing ? (
            <div className='flex w-full flex-col gap-2 rounded-[14px] border border-border-strong bg-surface p-3 shadow-sm'>
              <textarea
                rows={2}
                autoFocus
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    commitEdit();
                  } else if (e.key === 'Escape') {
                    setEditing(false);
                    setEditDraft(message.content);
                  }
                }}
                className='cat-scroll w-full resize-none bg-transparent text-sm leading-relaxed text-text focus:outline-none'
              />
              <div className='flex justify-end gap-1.5'>
                <button
                  type='button'
                  onClick={() => {
                    setEditing(false);
                    setEditDraft(message.content);
                  }}
                  className='h-7 cursor-pointer rounded-[7px] border border-border px-2.5 text-xs font-medium text-text-secondary hover:bg-surface-raised hover:text-text'
                >
                  Cancel
                </button>
                <button
                  type='button'
                  onClick={commitEdit}
                  className='h-7 cursor-pointer rounded-[7px] bg-primary px-2.5 text-xs font-medium text-primary-foreground hover:bg-primary-hover'
                >
                  Save &amp; resend
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  'rounded-[16px] px-4 py-2.5 text-text',
                  bubbleStyle === 'bubble'
                    ? 'border border-border bg-surface shadow-sm'
                    : 'bg-surface-raised',
                )}
                style={{ fontSize: 'var(--chat-font-size)', lineHeight: 'var(--chat-line-height)' }}
              >
                {message.isVoice && (
                  <span className='mr-1.5 inline-flex items-center align-[-2px] text-accent-brand-ink'>
                    <Mic className='size-3.5' strokeWidth={1.6} />
                  </span>
                )}
                <span className='whitespace-pre-wrap break-words'>{message.content}</span>
              </div>

              {onEditUserMessage && !isStreaming && (
                <div className='flex items-center gap-0.5 opacity-0 transition-opacity duration-[140ms] group-focus-within:opacity-100 group-hover:opacity-100'>
                  <Tooltip content='Edit message'>
                    <button
                      type='button'
                      aria-label='Edit message'
                      onClick={() => setEditing(true)}
                      className='inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-text-muted transition-colors hover:bg-sidebar-hover hover:text-text'
                    >
                      <Pencil className='size-3' strokeWidth={1.5} />
                    </button>
                  </Tooltip>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    );
  }

  const versions = message.versions ?? [];
  const activeIdx = Math.min(
    Math.max(0, message.activeVersionIndex ?? versions.length - 1),
    Math.max(0, versions.length - 1),
  );
  const currentVersion = versions[activeIdx];
  const displayContent = currentVersion ? currentVersion.content : message.content;
  const reasoning = currentVersion?.reasoning;
  const reasoningMs = currentVersion?.reasoningMs ?? 1200;
  const sources = currentVersion?.sources;

  const handleCopy = () => {
    onCopy(displayContent);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleRegen = () => {
    setRegenSpin((n) => n + 1);
    onRegenerate(message.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className='group flex w-full items-start gap-3'
    >
      <div className='mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface'>
        <CatMark size={16} active={isStreaming} />
      </div>

      <div className='flex min-w-0 flex-1 flex-col gap-2.5'>
        {reasoning && reasoning.length > 0 && (
          <Reasoning
            steps={reasoning}
            durationMs={reasoningMs}
            isStreaming={isStreaming && !streamingReasoningDone}
            defaultOpen={defaultReasoningOpen}
            visibleStepsCount={streamingReasoningSteps?.length}
          />
        )}

        <div
          className={cn(
            'min-w-0 text-text',
            bubbleStyle === 'bubble' &&
              'w-fit max-w-full rounded-[16px] border border-border bg-surface px-4 py-3 shadow-sm',
          )}
          style={{ fontSize: 'var(--chat-font-size)', lineHeight: 'var(--chat-line-height)' }}
        >
          {displayContent ? (
            <div className='flex flex-col gap-2'>
              {renderFormattedText(displayContent)}
              {isStreaming && streamingReasoningDone && <span className='cat-caret' />}
            </div>
          ) : (
            isStreaming &&
            streamingReasoningDone && <span className='cat-caret' />
          )}
        </div>

        {!isStreaming && sources && sources.length > 0 && <Sources sources={sources} />}

        {!isStreaming && (
          <div className='flex flex-wrap items-center gap-0.5 pt-0.5 opacity-100 transition-opacity duration-[160ms] sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100'>
            <Tooltip content={copied ? 'Copied' : 'Copy'}>
              <button
                type='button'
                onClick={handleCopy}
                aria-label='Copy response'
                className='inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text'
              >
                <AnimatePresence mode='wait' initial={false}>
                  {copied ? (
                    <motion.span
                      key='check'
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      transition={{ duration: 0.12 }}
                    >
                      <Check className='size-3.5 text-success' strokeWidth={1.75} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key='copy'
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      transition={{ duration: 0.12 }}
                    >
                      <Copy className='size-3.5' strokeWidth={1.5} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </Tooltip>

            <Tooltip content='Good response'>
              <button
                type='button'
                onClick={() => onFeedback(message.id, 'up')}
                aria-label='Good response'
                className={cn(
                  'inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-[color,background-color,transform] duration-[140ms] active:scale-95 hover:bg-sidebar-hover',
                  message.feedback === 'up' ? 'text-accent-brand-ink' : 'text-text-muted hover:text-text',
                )}
              >
                <ThumbsUp className='size-3.5' strokeWidth={1.5} />
              </button>
            </Tooltip>

            <Tooltip content='Bad response'>
              <button
                type='button'
                onClick={() => onFeedback(message.id, 'down')}
                aria-label='Bad response'
                className={cn(
                  'inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-[color,background-color,transform] duration-[140ms] active:scale-95 hover:bg-sidebar-hover',
                  message.feedback === 'down' ? 'text-destructive' : 'text-text-muted hover:text-text',
                )}
              >
                <ThumbsDown className='size-3.5' strokeWidth={1.5} />
              </button>
            </Tooltip>

            <Tooltip content='Regenerate'>
              <button
                type='button'
                onClick={handleRegen}
                aria-label='Regenerate response'
                className='inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text'
              >
                <motion.span
                  key={regenSpin}
                  initial={{ rotate: regenSpin > 0 ? -180 : 0 }}
                  animate={{ rotate: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className='inline-flex'
                >
                  <RotateCw className='size-3.5' strokeWidth={1.5} />
                </motion.span>
              </button>
            </Tooltip>

            <Tooltip content='Share'>
              <button
                type='button'
                onClick={() => onShare(displayContent)}
                aria-label='Share response'
                className='inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text'
              >
                <Share2 className='size-3.5' strokeWidth={1.5} />
              </button>
            </Tooltip>

            {versions.length > 1 && (
              <div className='ml-1 inline-flex items-center gap-0.5 rounded-[7px] border border-border bg-surface px-1 py-0.5 text-[11px] font-mono text-text-muted tabular-nums'>
                <button
                  type='button'
                  disabled={activeIdx === 0}
                  onClick={() => onSwitchVersion(message.id, activeIdx - 1)}
                  aria-label='Previous version'
                  className='inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[4px] hover:bg-sidebar-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-35'
                >
                  <ChevronLeft className='size-3' strokeWidth={1.6} />
                </button>
                <span className='px-1'>
                  {activeIdx + 1} / {versions.length}
                </span>
                <button
                  type='button'
                  disabled={activeIdx === versions.length - 1}
                  onClick={() => onSwitchVersion(message.id, activeIdx + 1)}
                  aria-label='Next version'
                  className='inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[4px] hover:bg-sidebar-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-35'
                >
                  <ChevronRight className='size-3' strokeWidth={1.6} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
