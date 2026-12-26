import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BatteryCharging,
  Cake,
  Calculator,
  CalendarCheck,
  CalendarClock,
  Coins,
  Compass,
  Eye,
  FileSearch,
  FileText,
  Gauge,
  HelpCircle,
  Image,
  Keyboard,
  LogOut,
  MoreHorizontal,
  Palette,
  PanelLeftClose,
  Pencil,
  Ruler,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { CatMark } from '@/components/cat-mark';
import { Badge, Kbd } from '@/components/ui/primitives';
import {
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/menu';
import { UI_STRINGS } from '@/lib/i18n';
import { PLUS_PLAN_MAP } from '@/lib/plans';
import type { ActiveView, Chat, LanguageCode, Subscription } from '@/lib/types';
import { cn, getDateBucket } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

interface AppSidebarProps {
  open: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  chats: Chat[];
  activeChatId: string | null;
  activeView: ActiveView;
  subscription: Subscription;
  language: LanguageCode;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onRenameChat: (chatId: string, title: string) => void;
  onDeleteChat: (chatId: string) => void;
  onOpenSearch: () => void;
  onSelectView: (view: ActiveView) => void;
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
  onOpenPrivacy: () => void;
  onOpenPaywall: () => void;
  onDevUnlockLifetime: () => void;
  onDecorativeToast: (msg: string) => void;
}

const BUCKET_ORDER: Array<'Today' | 'Yesterday' | 'Previous 7 days' | 'Older'> = [
  'Today',
  'Yesterday',
  'Previous 7 days',
  'Older',
];

function SidebarBody({
  chats,
  activeChatId,
  activeView,
  subscription,
  language,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  onOpenSearch,
  onSelectView,
  onOpenSettings,
  onOpenShortcuts,
  onOpenPrivacy,
  onOpenPaywall,
  onDevUnlockLifetime,
  onDecorativeToast,
  onCollapse,
  isMobile = false,
}: Omit<AppSidebarProps, 'open' | 'mobileOpen' | 'onCloseMobile' | 'onToggleDesktop'> & {
  onCollapse: () => void;
  isMobile?: boolean;
}) {
  const ui = UI_STRINGS[language] ?? UI_STRINGS.en;
  const [renamingId, setRenamingId] = React.useState<string | null>(null);
  const [renameDraft, setRenameDraft] = React.useState('');
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [devClicks, setDevClicks] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDevCreditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = devClicks + 1;
    if (next >= 7) {
      setDevClicks(0);
      onDevUnlockLifetime();
    } else {
      setDevClicks(next);
    }
  };

  React.useEffect(() => {
    if (renamingId) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [renamingId]);

  const startRename = (chat: Chat) => {
    setRenamingId(chat.id);
    setRenameDraft(chat.title);
  };

  const commitRename = () => {
    if (renamingId) {
      const next = renameDraft.trim().slice(0, 60);
      if (next) onRenameChat(renamingId, next);
    }
    setRenamingId(null);
  };

  const grouped = React.useMemo(() => {
    const map = new Map<string, Chat[]>();
    const sorted = [...chats].sort((a, b) => b.updatedAt - a.updatedAt);
    for (const chat of sorted) {
      const bucket = getDateBucket(chat.updatedAt);
      const list = map.get(bucket) ?? [];
      list.push(chat);
      map.set(bucket, list);
    }
    return BUCKET_ORDER.filter((b) => map.has(b)).map((bucket) => ({
      bucket,
      items: map.get(bucket)!,
    }));
  }, [chats]);

  return (
    <div className='flex h-full w-[260px] flex-col bg-sidebar text-text'>
      {/* Brand Header */}
      <div className='flex h-14 shrink-0 items-center justify-between px-3'>
        <button
          type='button'
          onClick={onNewChat}
          className='inline-flex cursor-pointer items-center gap-2 rounded-[8px] px-1.5 py-1 transition-[background-color] duration-[140ms] hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-ring'
        >
          <CatMark size={20} />
          <span className='text-[15px] font-medium tracking-[-0.01em] text-text'>CatGPT</span>
          {subscription.isPlus && <Badge variant='accent'>Plus</Badge>}
        </button>

        <button
          type='button'
          onClick={onCollapse}
          aria-label={isMobile ? 'Close sidebar' : 'Collapse sidebar'}
          className='inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
        >
          {isMobile ? (
            <X className='size-4' strokeWidth={1.5} />
          ) : (
            <PanelLeftClose className='size-4' strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Primary Actions */}
      <div className='flex flex-col gap-0.5 px-2.5 pb-2'>
        <button
          type='button'
          onClick={onNewChat}
          className='group flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] font-medium text-text transition-[background-color] duration-[140ms] hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-ring'
        >
          <SquarePen className='size-4 shrink-0 text-text-muted group-hover:text-text-secondary' strokeWidth={1.5} />
          <span className='truncate'>{ui.newChat}</span>
          <Kbd className='ml-auto hidden group-hover:inline-flex'>⌘ N</Kbd>
        </button>

        <button
          type='button'
          onClick={onOpenSearch}
          className='group flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] font-medium text-text-secondary transition-[background-color,color] duration-[140ms] hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-ring'
        >
          <Search className='size-4 shrink-0 text-text-muted' strokeWidth={1.5} />
          <span className='truncate'>{ui.searchChats}</span>
          <Kbd className='ml-auto hidden group-hover:inline-flex'>⌘ K</Kbd>
        </button>

        <MenuRoot size='md'>
          <MenuTrigger
            className={cn(
              'h-9 w-full justify-start gap-2.5 rounded-[8px] px-2.5 text-[13.5px] font-medium',
              activeView !== 'chat'
                ? 'bg-sidebar-active text-text shadow-sm'
                : 'text-text-secondary hover:bg-sidebar-hover hover:text-text',
            )}
          >
            <Compass className='size-4 shrink-0 text-text-muted' strokeWidth={1.5} />
            <span className='truncate'>{ui.explore}</span>
          </MenuTrigger>
          <MenuContent
            side={isMobile ? 'bottom' : 'right'}
            align='start'
            sideOffset={8}
            width={isMobile ? 280 : 464}
            className='max-h-[76dvh] overflow-y-auto p-1.5'
          >
            <MenuGroup>
              <div className='grid grid-cols-1 gap-0.5 sm:grid-cols-2'>
                <MenuItem
                  icon={<Image className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('image-studio')}
                >
                  Image studio
                </MenuItem>
                <MenuItem
                  icon={<Gauge className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-speed')}
                >
                  Internet speed test
                </MenuItem>
                <MenuItem
                  icon={<FileSearch className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-document')}
                >
                  Document analyzer
                </MenuItem>
                <MenuItem
                  icon={<FileText className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-meeting')}
                >
                  Meeting summarizer
                </MenuItem>
              </div>
            </MenuGroup>
            <MenuSeparator />
            <MenuGroup>
              <MenuLabel>{ui.gptsLabel}</MenuLabel>
              <div className='grid grid-cols-1 gap-0.5 sm:grid-cols-2'>
                <MenuItem
                  icon={<CalendarClock className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-year')}
                >
                  Next year predictor
                </MenuItem>
                <MenuItem
                  icon={<Ruler className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-height')}
                >
                  Height counter
                </MenuItem>
                <MenuItem
                  icon={<Calculator className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-calculator')}
                >
                  Calculator
                </MenuItem>
                <MenuItem
                  icon={<Coins className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-coin')}
                >
                  Coin flip oracle
                </MenuItem>
                <MenuItem
                  icon={<Eye className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-awake')}
                >
                  Are you awake detector
                </MenuItem>
                <MenuItem
                  icon={<ShieldAlert className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-password')}
                >
                  Password strength
                </MenuItem>
                <MenuItem
                  icon={<CalendarCheck className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-friday')}
                >
                  Is it Friday engine
                </MenuItem>
                <MenuItem
                  icon={<BatteryCharging className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-battery')}
                >
                  Battery estimator
                </MenuItem>
                <MenuItem
                  icon={<Palette className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-color')}
                >
                  Color picker AI
                </MenuItem>
                <MenuItem
                  icon={<Cake className='size-4' strokeWidth={1.5} />}
                  onSelect={() => onSelectView('gpt-age')}
                >
                  Age verifier
                </MenuItem>
              </div>
            </MenuGroup>
          </MenuContent>
        </MenuRoot>
      </div>

      {/* Chat History */}
      <div className='cat-scroll flex-1 overflow-y-auto px-2.5 py-2'>
        {grouped.length === 0 ? (
          <div className='px-2.5 pt-6 text-xs text-text-muted'>
            {ui.noChats}
          </div>
        ) : (
          <div className='flex flex-col gap-5'>
            {grouped.map(({ bucket, items }) => (
              <div key={bucket} className='flex flex-col gap-0.5'>
                <div className='px-2.5 pb-1 text-[11.5px] font-medium text-text-muted'>
                  {bucket}
                </div>
                <AnimatePresence initial={false}>
                  {items.map((chat) => {
                    const isActive = activeView === 'chat' && chat.id === activeChatId;
                    const isRenaming = renamingId === chat.id;

                    return (
                      <motion.div
                        key={chat.id}
                        layout
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className={cn(
                          'group relative flex h-[34px] items-center rounded-[8px] px-2.5 transition-[background-color,color] duration-[140ms]',
                          isActive
                            ? 'bg-sidebar-active text-text shadow-sm'
                            : 'text-text-secondary hover:bg-sidebar-hover hover:text-text',
                        )}
                      >
                        {isRenaming ? (
                          <input
                            ref={inputRef}
                            value={renameDraft}
                            maxLength={60}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                commitRename();
                              } else if (e.key === 'Escape') {
                                e.stopPropagation();
                                setRenamingId(null);
                              }
                            }}
                            className='h-6 w-full rounded-[5px] border border-accent-brand bg-surface px-1.5 text-[13px] text-text outline-none'
                          />
                        ) : confirmDeleteId === chat.id ? (
                          <div className='flex w-full items-center justify-between gap-1.5 text-xs'>
                            <span className='truncate font-medium text-destructive'>
                              {ui.deleteConfirm}
                            </span>
                            <div className='flex shrink-0 items-center gap-1'>
                              <button
                                type='button'
                                onClick={() => setConfirmDeleteId(null)}
                                className='h-6 cursor-pointer rounded-[5px] border border-border px-1.5 text-[11px] text-text-secondary hover:bg-surface-raised'
                              >
                                {ui.cancel}
                              </button>
                              <button
                                type='button'
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDeleteChat(chat.id);
                                }}
                                className='h-6 cursor-pointer rounded-[5px] bg-destructive px-1.5 text-[11px] font-medium text-destructive-foreground hover:opacity-90'
                              >
                                {ui.delete}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              type='button'
                              onClick={() => onSelectChat(chat.id)}
                              className='flex h-full min-w-0 flex-1 cursor-pointer items-center text-left text-[13px] font-normal focus-visible:outline-none'
                            >
                              <span className='truncate'>{chat.title}</span>
                            </button>

                            <MenuRoot size='sm'>
                              <MenuTrigger
                                className={cn(
                                  'ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] p-0 text-text-muted transition-opacity duration-[120ms] hover:bg-border hover:text-text',
                                  isActive
                                    ? 'opacity-100'
                                    : 'opacity-70 md:opacity-0 md:group-hover:opacity-100 md:data-popup-open:opacity-100',
                                )}
                              >
                                <MoreHorizontal className='size-3.5 shrink-0' strokeWidth={1.5} />
                              </MenuTrigger>
                              <MenuContent side='bottom' align='end' width={156}>
                                <MenuItem
                                  icon={<Pencil className='size-3.5' strokeWidth={1.5} />}
                                  onSelect={() => startRename(chat)}
                                >
                                  {ui.rename}
                                </MenuItem>
                                <MenuItem
                                  destructive
                                  icon={<Trash2 className='size-3.5' strokeWidth={1.5} />}
                                  onSelect={() => setConfirmDeleteId(chat.id)}
                                >
                                  {ui.delete}
                                </MenuItem>
                              </MenuContent>
                            </MenuRoot>
                          </>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Account Footer */}
      <div className='shrink-0 border-t border-sidebar-border p-2.5'>
        <MenuRoot size='md'>
          <MenuTrigger className='flex h-11 w-full items-center justify-start gap-2.5 rounded-[9px] px-2 hover:bg-sidebar-hover'>
            <span className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface text-xs font-medium text-text'>
              A
            </span>
            <span className='flex min-w-0 flex-1 flex-col text-left leading-tight'>
              <span className='truncate text-[13px] font-medium text-text'>Alex Meowson</span>
              <span className='truncate text-[11px] text-text-muted'>
                {subscription.isPlus
                  ? `Plus · ${subscription.planId ? PLUS_PLAN_MAP[subscription.planId].label : 'Monthly'}`
                  : ui.freeTier}
              </span>
            </span>
          </MenuTrigger>
          <MenuContent side='top' align='start' sideOffset={6} width={236}>
            <MenuGroup>
              <MenuLabel className='text-text-muted'>
                <button
                  type='button'
                  onClick={handleDevCreditClick}
                  className='w-full cursor-pointer text-left text-xs font-medium text-text-muted transition-colors hover:text-text-secondary'
                >
                  made by doruk
                </button>
              </MenuLabel>
            </MenuGroup>
            <MenuSeparator />
            <MenuGroup>
              <MenuItem
                icon={<Sparkles className='size-4' strokeWidth={1.5} />}
                description={subscription.isPlus ? 'Active subscription' : 'Priority access & faster replies'}
                onSelect={onOpenPaywall}
              >
                {subscription.isPlus ? ui.managePlan : ui.upgradeToPlus}
              </MenuItem>
              <MenuItem
                icon={<Settings className='size-4' strokeWidth={1.5} />}
                onSelect={onOpenSettings}
              >
                {ui.settings}
              </MenuItem>
              <MenuItem
                icon={<Keyboard className='size-4' strokeWidth={1.5} />}
                shortcut='⌘ /'
                onSelect={onOpenShortcuts}
              >
                {ui.shortcuts}
              </MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuGroup>
              <MenuItem
                icon={<ShieldCheck className='size-4' strokeWidth={1.5} />}
                onSelect={onOpenPrivacy}
              >
                {ui.privacyTerms}
              </MenuItem>
              <MenuItem
                icon={<HelpCircle className='size-4' strokeWidth={1.5} />}
                onSelect={() => onDecorativeToast('Help center is currently unavailable')}
              >
                {ui.help}
              </MenuItem>
              <MenuItem
                icon={<LogOut className='size-4' strokeWidth={1.5} />}
                onSelect={() => onDecorativeToast('You are using a local session')}
              >
                {ui.signOut}
              </MenuItem>
            </MenuGroup>
          </MenuContent>
        </MenuRoot>
      </div>
    </div>
  );
}

export function AppSidebar(props: AppSidebarProps) {
  return (
    <>
      {/* Desktop Collapsible Rail */}
      <motion.aside
        initial={false}
        animate={{ width: props.open ? 260 : 0, opacity: props.open ? 1 : 0 }}
        transition={{ duration: 0.24, ease: EASE }}
        className='hidden h-full shrink-0 overflow-hidden border-r border-sidebar-border md:block'
        aria-hidden={!props.open}
      >
        <SidebarBody {...props} onCollapse={props.onToggleDesktop} />
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {props.mobileOpen && (
          <div className='fixed inset-0 z-[var(--z-overlay)] md:hidden'>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE }}
              onClick={props.onCloseMobile}
              className='absolute inset-0 bg-overlay'
            />
            <motion.aside
              initial={{ x: -264 }}
              animate={{ x: 0 }}
              exit={{ x: -264 }}
              transition={{ duration: 0.24, ease: EASE }}
              className='relative z-10 h-full w-[260px] border-r border-sidebar-border shadow-lg'
            >
              <SidebarBody {...props} isMobile onCollapse={props.onCloseMobile} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
