import { motion } from 'motion/react';
import { Conversation } from '@/components/ai-elements/conversation';
import { MessageItem } from '@/components/ai-elements/message';
import { PromptInput } from '@/components/ai-elements/prompt-input';
import { SuggestionList } from '@/components/ai-elements/suggestion';
import { CatMark } from '@/components/cat-mark';
import type { LanguagePack } from '@/lib/meow-generator';
import type { Attachment, BubbleStyle, Message, ModelId } from '@/lib/types';

const EASE = [0.22, 1, 0.36, 1] as const;

interface ChatViewProps {
  messages: Message[];
  composerValue: string;
  onComposerChange: (val: string) => void;
  onSend: (attachments: Attachment[], overridePrompt?: string) => void;
  onStop: () => void;
  onOpenVoice: () => void;
  modelId: ModelId;
  onModelChange: (id: ModelId) => void;
  pack: LanguagePack;
  bubbleStyle: BubbleStyle;
  isGenerating: boolean;
  streamingMessageId: string | null;
  streamingReasoningSteps: string[];
  streamingReasoningDone: boolean;
  defaultReasoningOpen: boolean;
  isTemporary: boolean;
  onCopy: (text: string) => void;
  onFeedback: (messageId: string, value: 'up' | 'down') => void;
  onRegenerate: (messageId: string) => void;
  onEditUserMessage: (messageId: string, nextContent: string) => void;
  onShare: (text: string) => void;
  onSwitchVersion: (messageId: string, index: number) => void;
}

export function ChatView({
  messages,
  composerValue,
  onComposerChange,
  onSend,
  onStop,
  onOpenVoice,
  modelId,
  onModelChange,
  pack,
  bubbleStyle,
  isGenerating,
  streamingMessageId,
  streamingReasoningSteps,
  streamingReasoningDone,
  defaultReasoningOpen,
  isTemporary,
  onCopy,
  onFeedback,
  onRegenerate,
  onEditUserMessage,
  onShare,
  onSwitchVersion,
}: ChatViewProps) {
  const isEmpty = messages.length === 0;
  const scrollKey = `${messages.length}-${messages[messages.length - 1]?.content?.length ?? 0}`;

  if (isEmpty) {
    return (
      <div className='flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-10 sm:px-6'>
        <div className='flex w-full max-w-[680px] flex-col items-center gap-6'>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: EASE }}
            className='flex flex-col items-center gap-3 text-center'
          >
            <div className='flex h-11 w-11 items-center justify-center rounded-[13px] border border-border bg-surface shadow-sm'>
              <CatMark size={24} />
            </div>
            <h2 className='font-serif text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-text sm:text-[42px]'>
              {pack.emptyHeadline}
            </h2>
            <p className='max-w-md text-sm leading-relaxed text-text-secondary'>
              {isTemporary
                ? 'This thread disappears the moment you leave it.'
                : pack.emptySubline}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.06, ease: EASE }}
            className='w-full'
          >
            <PromptInput
              value={composerValue}
              onChange={onComposerChange}
              onSubmit={(atts) => onSend(atts)}
              onStop={onStop}
              onOpenVoice={onOpenVoice}
              modelId={modelId}
              onModelChange={onModelChange}
              placeholder={pack.composerPlaceholder}
              isGenerating={isGenerating}
              autoFocus
            />
          </motion.div>

          <SuggestionList
            items={pack.suggestions}
            onSelect={(prompt) => onSend([], prompt)}
          />
        </div>

        <p className='absolute bottom-3 left-0 right-0 px-4 text-center text-[11.5px] text-text-muted'>
          {pack.disclaimer}
        </p>
      </div>
    );
  }

  return (
    <div className='flex min-h-0 flex-1 flex-col'>
      <Conversation scrollTriggerKey={scrollKey} isStreaming={isGenerating}>
        {messages.map((msg) => {
          const isMsgStreaming = streamingMessageId === msg.id;
          return (
            <MessageItem
              key={msg.id}
              message={msg}
              bubbleStyle={bubbleStyle}
              isStreaming={isMsgStreaming}
              streamingReasoningSteps={isMsgStreaming ? streamingReasoningSteps : undefined}
              streamingReasoningDone={isMsgStreaming ? streamingReasoningDone : true}
              defaultReasoningOpen={defaultReasoningOpen}
              onCopy={onCopy}
              onFeedback={onFeedback}
              onRegenerate={onRegenerate}
              onEditUserMessage={onEditUserMessage}
              onShare={onShare}
              onSwitchVersion={onSwitchVersion}
            />
          );
        })}
      </Conversation>

      <div className='shrink-0 bg-background px-4 pb-3 pt-2 sm:px-6'>
        <div className='mx-auto w-full max-w-[720px]'>
          <PromptInput
            value={composerValue}
            onChange={onComposerChange}
            onSubmit={(atts) => onSend(atts)}
            onStop={onStop}
            onOpenVoice={onOpenVoice}
            modelId={modelId}
            onModelChange={onModelChange}
            placeholder={pack.composerPlaceholder}
            isGenerating={isGenerating}
          />
          <p className='mt-2 text-center text-[11.5px] text-text-muted'>
            {pack.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
