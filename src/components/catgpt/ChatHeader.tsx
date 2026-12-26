import {
  Copy,
  Download,
  MessageSquareDashed,
  MoreHorizontal,
  PanelLeftOpen,
  SquarePen,
} from 'lucide-react';
import { ContextMeter } from '@/components/ai-elements/context-meter';
import { MenuContent, MenuItem, MenuRoot, MenuTrigger } from '@/components/ui/menu';
import { Tooltip } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/primitives';
import { UI_STRINGS } from '@/lib/i18n';
import type { ActiveView, LanguageCode, ModelId } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ChatHeaderProps {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onNewChat: () => void;
  activeView: ActiveView;
  chatTitle: string;
  isTemporary: boolean;
  onToggleTemporary: () => void;
  onExportMarkdown: () => void;
  onCopyConversation: () => void;
  modelId: ModelId;
  messageCount: number;
  language: LanguageCode;
}

const VIEW_TITLES: Record<Exclude<ActiveView, 'chat'>, string> = {
  'image-studio': 'Image studio',
  'gpt-year': 'Next year predictor',
  'gpt-height': 'Height counter',
  'gpt-calculator': 'Calculator',
  'gpt-coin': 'Coin flip oracle',
  'gpt-awake': 'Are you awake detector',
  'gpt-password': 'Password strength',
  'gpt-friday': 'Is it Friday engine',
  'gpt-battery': 'Battery estimator',
  'gpt-meeting': 'Meeting summarizer',
  'gpt-speed': 'Internet speed test',
  'gpt-color': 'Color picker AI',
  'gpt-age': 'Age verifier',
  'gpt-document': 'Document analyzer',
};

export function ChatHeader({
  sidebarOpen,
  onOpenSidebar,
  onOpenMobileSidebar,
  onNewChat,
  activeView,
  chatTitle,
  isTemporary,
  onToggleTemporary,
  onExportMarkdown,
  onCopyConversation,
  modelId,
  messageCount,
  language,
}: ChatHeaderProps) {
  const ui = UI_STRINGS[language] ?? UI_STRINGS.en;
  const displayTitle =
    activeView === 'chat'
      ? messageCount > 0
        ? chatTitle
        : isTemporary
          ? ui.temporaryChat
          : ''
      : VIEW_TITLES[activeView];

  return (
    <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b border-transparent px-3 sm:px-4'>
      <div className='flex min-w-0 items-center gap-1.5'>
        {/* Mobile menu button */}
        <button
          type='button'
          onClick={onOpenMobileSidebar}
          aria-label='Open sidebar'
          className='inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text md:hidden'
        >
          <PanelLeftOpen className='size-4' strokeWidth={1.5} />
        </button>

        {/* Desktop expand button when collapsed */}
        {!sidebarOpen && (
          <div className='hidden items-center gap-1 md:flex'>
            <Tooltip content='Open sidebar' shortcut='⌘B' side='bottom'>
              <button
                type='button'
                onClick={onOpenSidebar}
                aria-label='Open sidebar'
                className='inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text'
              >
                <PanelLeftOpen className='size-4' strokeWidth={1.5} />
              </button>
            </Tooltip>
            <Tooltip content='New chat' shortcut='⌘N' side='bottom'>
              <button
                type='button'
                onClick={onNewChat}
                aria-label='New chat'
                className='inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text'
              >
                <SquarePen className='size-4' strokeWidth={1.5} />
              </button>
            </Tooltip>
          </div>
        )}

        {displayTitle && (
          <div className='flex min-w-0 items-center gap-2 pl-1'>
            <h1 className='truncate text-sm font-medium text-text'>{displayTitle}</h1>
            {activeView === 'chat' && isTemporary && (
              <Badge variant='default'>{ui.notSaved}</Badge>
            )}
          </div>
        )}
      </div>

      <div className='flex shrink-0 items-center gap-1'>
        {activeView === 'chat' && (
          <>
            <ContextMeter modelId={modelId} messageCount={messageCount} />
            {messageCount > 0 && (
              <MenuRoot size='sm'>
                <MenuTrigger className='inline-flex h-8 w-8 items-center justify-center rounded-[8px] p-0 text-text-muted hover:bg-sidebar-hover hover:text-text'>
                  <MoreHorizontal className='size-4 shrink-0' strokeWidth={1.5} />
                </MenuTrigger>
                <MenuContent side='bottom' align='end' width={196}>
                  <MenuItem
                    icon={<Copy className='size-3.5' strokeWidth={1.5} />}
                    onSelect={onCopyConversation}
                  >
                    Copy conversation
                  </MenuItem>
                  <MenuItem
                    icon={<Download className='size-3.5' strokeWidth={1.5} />}
                    onSelect={onExportMarkdown}
                  >
                    Export Markdown (.md)
                  </MenuItem>
                </MenuContent>
              </MenuRoot>
            )}
            <Tooltip
              content={isTemporary ? 'Temporary chat on' : 'Temporary chat'}
              shortcut='⌘I'
              side='bottom'
            >
              <button
                type='button'
                onClick={onToggleTemporary}
                aria-label='Toggle temporary chat'
                aria-pressed={isTemporary}
                className={cn(
                  'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] transition-[color,background-color] duration-[140ms] focus-visible:outline-2 focus-visible:outline-ring',
                  isTemporary
                    ? 'bg-accent-brand-soft text-accent-brand-ink'
                    : 'text-text-muted hover:bg-sidebar-hover hover:text-text',
                )}
              >
                <MessageSquareDashed className='size-4' strokeWidth={1.5} />
              </button>
            </Tooltip>
          </>
        )}
      </div>
    </header>
  );
}
