import * as React from 'react';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/toaster';
import {
  generateCatResponse,
  generateChatTitle,
  LANGUAGE_PACKS,
} from '@/lib/meow-generator';
import {
  clearAllData,
  DEFAULT_SETTINGS,
  DEFAULT_SUBSCRIPTION,
  loadActiveChatId,
  loadChats,
  loadGallery,
  loadSettings,
  loadSubscription,
  saveActiveChatId,
  saveChats,
  saveGallery,
  saveSettings,
  saveSubscription,
} from '@/lib/storage';
import { createPlusSubscription, isSubscriptionExpired, PLUS_PLAN_MAP } from '@/lib/plans';
import type {
  ActiveView,
  Attachment,
  Chat,
  GeneratedImage,
  Message,
  MessageVersion,
  ModelId,
  PlusPlanId,
  Settings,
  Subscription,
} from '@/lib/types';
import { createChatSlug, createId } from '@/lib/utils';
import { AppSidebar } from './AppSidebar';
import { ChatHeader } from './ChatHeader';
import { ChatView } from './ChatView';

// Code-split secondary views and dialogs to keep initial bundle lean
const GptToolView = React.lazy(() =>
  import('./GptToolView').then((m) => ({ default: m.GptToolView })),
);
const ImageStudioView = React.lazy(() =>
  import('./ImageStudioView').then((m) => ({ default: m.ImageStudioView })),
);
const PaywallDialog = React.lazy(() =>
  import('./PaywallDialog').then((m) => ({ default: m.PaywallDialog })),
);
const PrivacyDialog = React.lazy(() =>
  import('./PrivacyDialog').then((m) => ({ default: m.PrivacyDialog })),
);
const SearchChatsDialog = React.lazy(() =>
  import('./SearchChatsDialog').then((m) => ({ default: m.SearchChatsDialog })),
);
const SettingsDialog = React.lazy(() =>
  import('./SettingsDialog').then((m) => ({ default: m.SettingsDialog })),
);
const ShortcutsDialog = React.lazy(() =>
  import('./ShortcutsDialog').then((m) => ({ default: m.ShortcutsDialog })),
);
const VoiceModeOverlay = React.lazy(() =>
  import('./VoiceModeOverlay').then((m) => ({ default: m.VoiceModeOverlay })),
);

function ViewFallback() {
  return (
    <div className='flex flex-1 items-center justify-center text-xs text-text-muted'>
      Loading…
    </div>
  );
}

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 5000;

const VALID_TOOL_VIEWS = new Set<ActiveView>([
  'image-studio',
  'gpt-year',
  'gpt-height',
  'gpt-calculator',
  'gpt-coin',
  'gpt-awake',
  'gpt-password',
  'gpt-friday',
  'gpt-battery',
  'gpt-meeting',
  'gpt-speed',
  'gpt-color',
  'gpt-age',
  'gpt-document',
]);

const APP_BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

function appUrl(query = ''): string {
  return query ? `${APP_BASE}?${query}` : APP_BASE;
}

function setUrl(nextUrl: string, replace = false): void {
  if (typeof window === 'undefined') return;
  const resolved = nextUrl === '/' ? APP_BASE : nextUrl.startsWith('/?') ? `${APP_BASE}${nextUrl.slice(1)}` : nextUrl;
  const current = `${window.location.pathname}${window.location.search}`;
  if (current === resolved) return;
  if (replace) window.history.replaceState(null, '', resolved);
  else window.history.pushState(null, '', resolved);
}

export function CatGPTApp() {
  const [hydrated, setHydrated] = React.useState(false);
  const [chats, setChats] = React.useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = React.useState<string | null>(null);
  const [tempChat, setTempChat] = React.useState<Chat | null>(null);
  const [activeView, setActiveView] = React.useState<ActiveView>('chat');
  const [modelId, setModelId] = React.useState<ModelId>('catgpt');
  const [settings, setSettings] = React.useState<Settings>(DEFAULT_SETTINGS);
  const [subscription, setSubscription] = React.useState<Subscription>(DEFAULT_SUBSCRIPTION);
  const [gallery, setGallery] = React.useState<GeneratedImage[]>([]);
  const [resolvedTheme, setResolvedTheme] = React.useState<'light' | 'dark'>('light');

  // Shell & modal state
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [paywallOpen, setPaywallOpen] = React.useState(false);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const [privacyOpen, setPrivacyOpen] = React.useState(false);
  const [voiceOpen, setVoiceOpen] = React.useState(false);

  // Composer & streaming state
  const [composerValue, setComposerValue] = React.useState('');
  const [streamingMessageId, setStreamingMessageId] = React.useState<string | null>(null);
  const [streamingReasoningSteps, setStreamingReasoningSteps] = React.useState<string[]>([]);
  const [streamingReasoningDone, setStreamingReasoningDone] = React.useState(true);

  const streamTimersRef = React.useRef<number[]>([]);
  const sendTimestampsRef = React.useRef<number[]>([]);

  // Initial client hydration from localStorage + URL routing
  React.useEffect(() => {
    const loadedChats = loadChats();
    const loadedSettings = loadSettings();
    const loadedSub = loadSubscription();
    const loadedGallery = loadGallery();
    const savedActive = loadActiveChatId();

    setChats(loadedChats);
    setSettings(loadedSettings);
    setSubscription(loadedSub);
    setGallery(loadedGallery);

    const params = new URLSearchParams(window.location.search);
    const urlChat = params.get('c');
    const urlTool = params.get('tool') as ActiveView | null;

    if (urlChat) {
      const matched = loadedChats.find((c) => c.slug === urlChat || c.id === urlChat);
      if (matched) {
        setActiveChatId(matched.id);
        setModelId(matched.modelId);
        setActiveView('chat');
      } else {
        setUrl('/', true);
      }
    } else if (urlTool && VALID_TOOL_VIEWS.has(urlTool)) {
      setActiveView(urlTool);
    } else if (savedActive && loadedChats.some((c) => c.id === savedActive)) {
      const existing = loadedChats.find((c) => c.id === savedActive)!;
      setActiveChatId(existing.id);
      setModelId(existing.modelId);
      setUrl(`/?c=${encodeURIComponent(existing.slug)}`, true);
    }
    setHydrated(true);
  }, []);

  // Theme sync
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark =
        settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      setResolvedTheme(dark ? 'dark' : 'light');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [settings.theme]);

  // Font scale sync
  React.useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', settings.fontScale);
  }, [settings.fontScale]);

  // Auto-expire Plus plan cleanly when its allocated span elapses
  React.useEffect(() => {
    if (!hydrated || !subscription.isPlus || !subscription.expiresAt) return;
    const checkExpiry = () => {
      if (isSubscriptionExpired(subscription)) {
        setSubscription(DEFAULT_SUBSCRIPTION);
        toast('Your CatGPT Plus plan has expired');
      }
    };
    checkExpiry();
    const id = window.setInterval(checkExpiry, 60_000);
    return () => window.clearInterval(id);
  }, [hydrated, subscription]);

  // Persist to localStorage
  React.useEffect(() => {
    if (!hydrated) return;
    saveChats(chats);
  }, [chats, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    saveSettings(settings);
  }, [settings, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    saveSubscription(subscription);
  }, [subscription, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    saveGallery(gallery);
  }, [gallery, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    saveActiveChatId(activeChatId);
  }, [activeChatId, hydrated]);

  const stopStreaming = React.useCallback(() => {
    streamTimersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    streamTimersRef.current = [];
    setStreamingMessageId(null);
    setStreamingReasoningDone(true);
  }, []);

  React.useEffect(() => () => stopStreaming(), [stopStreaming]);

  // Browser back/forward navigation support
  React.useEffect(() => {
    if (!hydrated) return;
    const onPopState = () => {
      stopStreaming();
      setTempChat(null);
      const params = new URLSearchParams(window.location.search);
      const urlChat = params.get('c');
      const urlTool = params.get('tool') as ActiveView | null;
      if (urlChat) {
        const matched = chats.find((c) => c.slug === urlChat || c.id === urlChat);
        if (matched) {
          setActiveChatId(matched.id);
          setModelId(matched.modelId);
          setActiveView('chat');
          return;
        }
      }
      if (urlTool && VALID_TOOL_VIEWS.has(urlTool)) {
        setActiveView(urlTool);
        return;
      }
      setActiveChatId(null);
      setActiveView('chat');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [chats, hydrated, stopStreaming]);

  const isTemporary = tempChat !== null;
  const activeChat = React.useMemo(
    () => (tempChat ? tempChat : chats.find((c) => c.id === activeChatId) ?? null),
    [tempChat, chats, activeChatId],
  );

  const pack = LANGUAGE_PACKS[settings.language] ?? LANGUAGE_PACKS.en;

  const mutateActiveChat = React.useCallback(
    (targetId: string, isTempTarget: boolean, updater: (chat: Chat) => Chat) => {
      if (isTempTarget) {
        setTempChat((prev) => (prev && prev.id === targetId ? updater(prev) : prev));
      } else {
        setChats((prev) => prev.map((c) => (c.id === targetId ? updater(c) : c)));
      }
    },
    [],
  );

  // Stream a generated payload into an assistant message (both reasoning & words!)
  const streamVersionIntoMessage = React.useCallback(
    (
      chatId: string,
      isTempTarget: boolean,
      assistantMsgId: string,
      version: MessageVersion,
      wordDelayMs: number,
    ) => {
      stopStreaming();
      setStreamingMessageId(assistantMsgId);
      setStreamingReasoningSteps(version.reasoning?.slice(0, 1) ?? []);
      setStreamingReasoningDone(false);

      const reasoningSteps = version.reasoning ?? [];
      const reasoningTotalMs = Math.max(450, Math.min(1800, version.reasoningMs ?? 900));
      const perStepMs = reasoningSteps.length > 0 ? reasoningTotalMs / reasoningSteps.length : 0;

      reasoningSteps.forEach((_, idx) => {
        if (idx === 0) return;
        const tid = window.setTimeout(() => {
          setStreamingReasoningSteps(reasoningSteps.slice(0, idx + 1));
        }, perStepMs * idx);
        streamTimersRef.current.push(tid);
      });

      const startWordsTid = window.setTimeout(() => {
        setStreamingReasoningDone(true);
        const tokens = version.content.split(/(\s+)/);
        let idx = 0;

        const intervalId = window.setInterval(() => {
          idx += 1;
          const partial = tokens.slice(0, idx).join('');
          mutateActiveChat(chatId, isTempTarget, (chat) => ({
            ...chat,
            updatedAt: Date.now(),
            messages: chat.messages.map((m) => {
              if (m.id !== assistantMsgId) return m;
              const versions = [...(m.versions ?? [])];
              const lastIdx = versions.length - 1;
              if (lastIdx >= 0) {
                versions[lastIdx] = { ...versions[lastIdx], content: partial };
              }
              return { ...m, content: partial, versions, activeVersionIndex: lastIdx };
            }),
          }));

          if (idx >= tokens.length) {
            window.clearInterval(intervalId);
            setStreamingMessageId(null);
            setStreamingReasoningDone(true);
          }
        }, wordDelayMs);

        streamTimersRef.current.push(intervalId);
      }, reasoningTotalMs);

      streamTimersRef.current.push(startWordsTid);
    },
    [mutateActiveChat, stopStreaming],
  );

  const handleSend = React.useCallback(
    (attachments: Attachment[] = [], overridePrompt?: string) => {
      const text = (overridePrompt ?? composerValue).trim();
      if (!text && attachments.length === 0) return;
      if (streamingMessageId) return;

      // Sliding-window rate limit (5 messages / 5 seconds)
      const now = Date.now();
      sendTimestampsRef.current = sendTimestampsRef.current.filter(
        (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
      );
      if (sendTimestampsRef.current.length >= RATE_LIMIT_MAX) {
        toast('Too many requests. Please wait a moment and try again.');
        return;
      }
      sendTimestampsRef.current.push(now);

      const userMsg: Message = {
        id: createId('msg'),
        role: 'user',
        content: text || '(attached file)',
        attachments: attachments.length > 0 ? attachments : undefined,
        createdAt: now,
      };

      const payload = generateCatResponse(userMsg.content, settings.language, modelId);
      const version: MessageVersion = {
        id: createId('ver'),
        content: '',
        reasoning: payload.reasoning,
        reasoningMs: payload.reasoningMs,
        sources: payload.sources,
        createdAt: now,
        modelId,
      };

      const assistantMsg: Message = {
        id: createId('msg'),
        role: 'assistant',
        content: '',
        versions: [version],
        activeVersionIndex: 0,
        feedback: null,
        createdAt: now,
        modelId,
      };

      let targetId: string;
      let isTempTarget = isTemporary;

      if (tempChat) {
        targetId = tempChat.id;
        setTempChat((prev) =>
          prev
            ? {
                ...prev,
                title: prev.messages.length === 0 ? generateChatTitle(userMsg.content) : prev.title,
                messages: [...prev.messages, userMsg, assistantMsg],
                updatedAt: now,
              }
            : prev,
        );
      } else if (activeChat) {
        targetId = activeChat.id;
        setChats((prev) =>
          prev.map((c) =>
            c.id === targetId
              ? {
                  ...c,
                  title: c.messages.length === 0 ? generateChatTitle(userMsg.content) : c.title,
                  messages: [...c.messages, userMsg, assistantMsg],
                  updatedAt: now,
                  modelId,
                }
              : c,
          ),
        );
      } else {
        targetId = createId('chat');
        const title = generateChatTitle(userMsg.content);
        const slug = createChatSlug(title, targetId);
        const newChat: Chat = {
          id: targetId,
          slug,
          title,
          messages: [userMsg, assistantMsg],
          createdAt: now,
          updatedAt: now,
          modelId,
        };
        setChats((prev) => [newChat, ...prev]);
        setActiveChatId(targetId);
        setUrl(`/?c=${encodeURIComponent(slug)}`);
        isTempTarget = false;
      }

      setComposerValue('');
      setActiveView('chat');

      const delay = modelId === 'catgpt-turbo' ? 24 : modelId === 'catgpt-mini' ? 36 : 52;
      streamVersionIntoMessage(
        targetId,
        isTempTarget,
        assistantMsg.id,
        { ...version, content: payload.content },
        delay,
      );
    },
    [
      activeChat,
      composerValue,
      isTemporary,
      modelId,
      settings.language,
      streamVersionIntoMessage,
      streamingMessageId,
      tempChat,
    ],
  );

  const handleRegenerate = React.useCallback(
    (assistantMsgId: string) => {
      if (!activeChat || streamingMessageId) return;
      const msgIndex = activeChat.messages.findIndex((m) => m.id === assistantMsgId);
      const prevUser = msgIndex > 0 ? activeChat.messages[msgIndex - 1] : undefined;
      const prompt = prevUser?.content ?? 'meow';
      const now = Date.now();
      const payload = generateCatResponse(prompt, settings.language, modelId);
      const newVersion: MessageVersion = {
        id: createId('ver'),
        content: '',
        reasoning: payload.reasoning,
        reasoningMs: payload.reasoningMs,
        sources: payload.sources,
        createdAt: now,
        modelId,
      };

      mutateActiveChat(activeChat.id, isTemporary, (chat) => ({
        ...chat,
        updatedAt: now,
        messages: chat.messages.map((m) => {
          if (m.id !== assistantMsgId) return m;
          const nextVersions = [...(m.versions ?? []), newVersion];
          return {
            ...m,
            content: '',
            versions: nextVersions,
            activeVersionIndex: nextVersions.length - 1,
          };
        }),
      }));

      const delay = modelId === 'catgpt-turbo' ? 24 : modelId === 'catgpt-mini' ? 36 : 52;
      streamVersionIntoMessage(
        activeChat.id,
        isTemporary,
        assistantMsgId,
        { ...newVersion, content: payload.content },
        delay,
      );
    },
    [activeChat, isTemporary, modelId, mutateActiveChat, settings.language, streamVersionIntoMessage, streamingMessageId],
  );

  const handleVoiceTurn = React.useCallback(
    (userText: string, replyText: string, reasoning: string[], reasoningMs: number) => {
      const now = Date.now();
      const userMsg: Message = {
        id: createId('msg'),
        role: 'user',
        content: userText,
        isVoice: true,
        createdAt: now,
      };
      const assistantMsg: Message = {
        id: createId('msg'),
        role: 'assistant',
        content: replyText,
        modelId,
        createdAt: now,
        activeVersionIndex: 0,
        versions: [
          {
            id: createId('ver'),
            content: replyText,
            reasoning,
            reasoningMs,
            createdAt: now,
            modelId,
          },
        ],
      };

      if (tempChat) {
        setTempChat((prev) =>
          prev
            ? {
                ...prev,
                title: prev.messages.length === 0 ? generateChatTitle(userText) : prev.title,
                messages: [...prev.messages, userMsg, assistantMsg],
                updatedAt: now,
              }
            : prev,
        );
      } else if (activeChat) {
        setChats((prev) =>
          prev.map((c) =>
            c.id === activeChat.id
              ? { ...c, messages: [...c.messages, userMsg, assistantMsg], updatedAt: now }
              : c,
          ),
        );
      } else {
        const id = createId('chat');
        const title = generateChatTitle(userText);
        const slug = createChatSlug(title, id);
        const created: Chat = {
          id,
          slug,
          title,
          messages: [userMsg, assistantMsg],
          createdAt: now,
          updatedAt: now,
          modelId,
        };
        setChats((prev) => [created, ...prev]);
        setActiveChatId(id);
        setUrl(`/?c=${encodeURIComponent(slug)}`);
      }
      setActiveView('chat');
    },
    [activeChat, modelId, tempChat],
  );

  const handleNewChat = React.useCallback(() => {
    stopStreaming();
    setTempChat(null);
    setActiveChatId(null);
    setActiveView('chat');
    setComposerValue('');
    setMobileSidebarOpen(false);
    setUrl('/');
  }, [stopStreaming]);

  const handleToggleTemporary = React.useCallback(() => {
    stopStreaming();
    if (tempChat) {
      setTempChat(null);
      toast('Temporary chat ended');
    } else {
      const tid = createId('temp');
      setTempChat({
        id: tid,
        slug: tid,
        title: 'Temporary chat',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        modelId,
        isTemporary: true,
      });
      setActiveView('chat');
      setUrl('/', true);
      toast('Temporary chat enabled — nothing will be saved');
    }
  }, [modelId, stopStreaming, tempChat]);

  const handleSelectChat = React.useCallback(
    (chatId: string) => {
      stopStreaming();
      setTempChat(null);
      setActiveChatId(chatId);
      const found = chats.find((c) => c.id === chatId);
      if (found) {
        setModelId(found.modelId);
        setUrl(`/?c=${encodeURIComponent(found.slug)}`);
      }
      setActiveView('chat');
      setMobileSidebarOpen(false);
    },
    [chats, stopStreaming],
  );

  const handleRenameChat = React.useCallback((chatId: string, title: string) => {
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, title } : c)));
  }, []);

  const handleDeleteChat = React.useCallback(
    (chatId: string) => {
      if (activeChatId === chatId) {
        stopStreaming();
        setActiveChatId(null);
        setUrl('/', true);
      }
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      toast('Chat deleted');
    },
    [activeChatId, stopStreaming],
  );

  const handleFeedback = React.useCallback(
    (messageId: string, value: 'up' | 'down') => {
      if (!activeChat) return;
      mutateActiveChat(activeChat.id, isTemporary, (chat) => ({
        ...chat,
        messages: chat.messages.map((m) =>
          m.id === messageId
            ? { ...m, feedback: m.feedback === value ? null : value }
            : m,
        ),
      }));
      toast('Thanks for your feedback');
    },
    [activeChat, isTemporary, mutateActiveChat],
  );

  const handleSwitchVersion = React.useCallback(
    (messageId: string, index: number) => {
      if (!activeChat) return;
      mutateActiveChat(activeChat.id, isTemporary, (chat) => ({
        ...chat,
        messages: chat.messages.map((m) => {
          if (m.id !== messageId || !m.versions) return m;
          const clamped = Math.max(0, Math.min(m.versions.length - 1, index));
          return {
            ...m,
            activeVersionIndex: clamped,
            content: m.versions[clamped].content,
          };
        }),
      }));
    },
    [activeChat, isTemporary, mutateActiveChat],
  );

  const handleEditUserMessage = React.useCallback(
    (userMsgId: string, nextContent: string) => {
      if (!activeChat || streamingMessageId) return;
      const idx = activeChat.messages.findIndex((m) => m.id === userMsgId);
      if (idx === -1) return;
      const now = Date.now();
      const payload = generateCatResponse(nextContent, settings.language, modelId);
      const version: MessageVersion = {
        id: createId('ver'),
        content: '',
        reasoning: payload.reasoning,
        reasoningMs: payload.reasoningMs,
        sources: payload.sources,
        createdAt: now,
        modelId,
      };
      const assistantMsg: Message = {
        id: createId('msg'),
        role: 'assistant',
        content: '',
        versions: [version],
        activeVersionIndex: 0,
        feedback: null,
        createdAt: now,
        modelId,
      };

      mutateActiveChat(activeChat.id, isTemporary, (chat) => {
        const prefix = chat.messages.slice(0, idx);
        const updatedUser: Message = { ...chat.messages[idx], content: nextContent };
        return {
          ...chat,
          updatedAt: now,
          messages: [...prefix, updatedUser, assistantMsg],
        };
      });

      const delay = modelId === 'catgpt-turbo' ? 24 : modelId === 'catgpt-mini' ? 36 : 52;
      streamVersionIntoMessage(
        activeChat.id,
        isTemporary,
        assistantMsg.id,
        { ...version, content: payload.content },
        delay,
      );
    },
    [activeChat, isTemporary, modelId, mutateActiveChat, settings.language, streamVersionIntoMessage, streamingMessageId],
  );

  const buildChatMarkdown = React.useCallback((chat: Chat) => {
    const lines = [`# ${chat.title}`, ''];
    for (const m of chat.messages) {
      const heading = m.role === 'user' ? '### You' : '### CatGPT';
      const content =
        m.role === 'assistant' && m.versions && m.versions.length > 0
          ? m.versions[m.activeVersionIndex ?? m.versions.length - 1]?.content ?? m.content
          : m.content;
      lines.push(heading, '', content, '');
    }
    return lines.join('\n').trim() + '\n';
  }, []);

  const handleCopyConversation = React.useCallback(() => {
    if (!activeChat || activeChat.messages.length === 0) return;
    navigator.clipboard?.writeText(buildChatMarkdown(activeChat)).catch(() => {});
    toast('Conversation copied as Markdown');
  }, [activeChat, buildChatMarkdown]);

  const handleExportMarkdown = React.useCallback(() => {
    if (!activeChat || activeChat.messages.length === 0) return;
    const md = buildChatMarkdown(activeChat);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName =
      activeChat.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'catgpt-chat';
    a.download = `${safeName}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Exported chat as Markdown');
  }, [activeChat, buildChatMarkdown]);

  const devGreedyCountRef = React.useRef(0);

  const handleDevUnlockLifetime = React.useCallback(() => {
    if (subscription.isPlus && subscription.planId === 'lifetime') {
      const quips = [
        'Nice try. You already own forever; the developer is still broke.',
        'Lifetime cannot be stacked. Please go enjoy your infinite meows.',
        'You already have the Lifetime plan. Save some for the shareholders.',
        'Be less greedy — you already have Lifetime. Double-forever is not a plan.',
      ];
      toast(quips[devGreedyCountRef.current % quips.length]);
      devGreedyCountRef.current += 1;
      return;
    }
    const nextSub = createPlusSubscription('lifetime');
    setSubscription(nextSub);
    toast('Developer override accepted. Lifetime unlocked.');
  }, [subscription.isPlus, subscription.planId]);

  const handleCopy = React.useCallback((text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    toast('Copied to clipboard');
  }, []);

  const handleShare = React.useCallback((text: string) => {
    if (navigator.share) {
      navigator.share({ title: 'CatGPT', text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text).catch(() => {});
      toast('Response copied for sharing');
    }
  }, []);

  // Global keyboard shortcuts
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewChat();
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((v) => !v);
      } else if (mod && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        handleToggleTemporary();
      } else if (mod && e.key === '/') {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      } else if (e.key === 'Escape' && streamingMessageId) {
        stopStreaming();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNewChat, handleToggleTemporary, stopStreaming, streamingMessageId]);

  const handleClearAll = React.useCallback(() => {
    stopStreaming();
    clearAllData();
    setChats([]);
    setActiveChatId(null);
    setTempChat(null);
    setGallery([]);
    setSettings(DEFAULT_SETTINGS);
    setSubscription(DEFAULT_SUBSCRIPTION);
    setActiveView('chat');
    setUrl('/', true);
    toast('All local data cleared');
  }, [stopStreaming]);

  const handleAddGalleryImage = React.useCallback((item: GeneratedImage) => {
    setGallery((prev) => [item, ...prev]);
  }, []);

  const handleDeleteGalleryImage = React.useCallback((id: string) => {
    setGallery((prev) => prev.filter((item) => item.id !== id));
    toast('Image removed');
  }, []);

  return (
    <div className='relative flex h-dvh w-full overflow-hidden bg-background text-text'>
      <AppSidebar
        open={sidebarOpen}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onToggleDesktop={() => setSidebarOpen((v) => !v)}
        chats={chats}
        activeChatId={activeChat?.id ?? null}
        activeView={activeView}
        subscription={subscription}
        language={settings.language}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        onOpenSearch={() => setSearchOpen(true)}
        onSelectView={(v) => {
          setActiveView(v);
          setMobileSidebarOpen(false);
          setUrl(v === 'chat' ? '/' : `/?tool=${encodeURIComponent(v)}`);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenPaywall={() => setPaywallOpen(true)}
        onDevUnlockLifetime={handleDevUnlockLifetime}
        onDecorativeToast={(msg) => toast(msg)}
      />

      <main className='relative flex min-w-0 flex-1 flex-col overflow-hidden'>
        <ChatHeader
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onNewChat={handleNewChat}
          activeView={activeView}
          chatTitle={activeChat?.title ?? ''}
          isTemporary={isTemporary}
          onToggleTemporary={handleToggleTemporary}
          onExportMarkdown={handleExportMarkdown}
          onCopyConversation={handleCopyConversation}
          modelId={modelId}
          messageCount={activeChat?.messages.length ?? 0}
          language={settings.language}
        />

        {activeView === 'chat' && (
          <ChatView
            messages={activeChat?.messages ?? []}
            composerValue={composerValue}
            onComposerChange={setComposerValue}
            onSend={handleSend}
            onStop={stopStreaming}
            onOpenVoice={() => setVoiceOpen(true)}
            modelId={modelId}
            onModelChange={setModelId}
            pack={pack}
            bubbleStyle={settings.bubbleStyle}
            isGenerating={Boolean(streamingMessageId)}
            streamingMessageId={streamingMessageId}
            streamingReasoningSteps={streamingReasoningSteps}
            streamingReasoningDone={streamingReasoningDone}
            defaultReasoningOpen={settings.reasoningExpandedByDefault}
            isTemporary={isTemporary}
            onCopy={handleCopy}
            onFeedback={handleFeedback}
            onRegenerate={handleRegenerate}
            onEditUserMessage={handleEditUserMessage}
            onShare={handleShare}
            onSwitchVersion={handleSwitchVersion}
          />
        )}

        {activeView === 'image-studio' && (
          <React.Suspense fallback={<ViewFallback />}>
            <ImageStudioView
              gallery={gallery}
              onAddImage={handleAddGalleryImage}
              onDeleteImage={handleDeleteGalleryImage}
            />
          </React.Suspense>
        )}

        {activeView !== 'chat' && activeView !== 'image-studio' && (
          <React.Suspense fallback={<ViewFallback />}>
            <GptToolView
              view={activeView}
              isPlus={subscription.isPlus}
              onOpenPaywall={() => setPaywallOpen(true)}
              onSelectPlan={(planId: PlusPlanId) => {
                const nextSub = createPlusSubscription(planId);
                setSubscription(nextSub);
                toast(`CatGPT Plus (${PLUS_PLAN_MAP[planId].label}) is now active`);
              }}
            />
          </React.Suspense>
        )}
      </main>

      {/* Lazy-loaded Modals & Overlays */}
      <React.Suspense fallback={null}>
        {searchOpen && (
          <SearchChatsDialog
            open={searchOpen}
            onOpenChange={setSearchOpen}
            chats={chats}
            onSelectChat={handleSelectChat}
          />
        )}

        {settingsOpen && (
          <SettingsDialog
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
            settings={settings}
            subscription={subscription}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onOpenPaywall={() => setPaywallOpen(true)}
            onCancelPlus={() => {
              setSubscription(DEFAULT_SUBSCRIPTION);
              toast('Subscription cancelled');
            }}
            onClearAllData={handleClearAll}
          />
        )}

        {paywallOpen && (
          <PaywallDialog
            open={paywallOpen}
            onOpenChange={setPaywallOpen}
            subscription={subscription}
            onActivatePlan={(planId: PlusPlanId) => {
              const nextSub = createPlusSubscription(planId);
              setSubscription(nextSub);
              toast(`CatGPT Plus (${PLUS_PLAN_MAP[planId].label}) is now active`);
            }}
            onCancelPlus={() => {
              setSubscription(DEFAULT_SUBSCRIPTION);
              toast('Subscription cancelled');
            }}
          />
        )}

        {shortcutsOpen && (
          <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
        )}

        {privacyOpen && (
          <PrivacyDialog open={privacyOpen} onOpenChange={setPrivacyOpen} />
        )}

        {voiceOpen && (
          <VoiceModeOverlay
            open={voiceOpen}
            language={settings.language}
            modelId={modelId}
            muted={settings.voiceMuted}
            onToggleMute={() => setSettings((prev) => ({ ...prev, voiceMuted: !prev.voiceMuted }))}
            onClose={() => setVoiceOpen(false)}
            onCommitTurn={handleVoiceTurn}
          />
        )}
      </React.Suspense>

      <Toaster theme={resolvedTheme} />
    </div>
  );
}
