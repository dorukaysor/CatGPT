import { isSubscriptionExpired } from './plans';
import type { Chat, GeneratedImage, Settings, Subscription } from './types';
import { createChatSlug } from './utils';

export const STORAGE_KEYS = {
  chats: 'catgpt:chats:v1',
  settings: 'catgpt:settings:v1',
  subscription: 'catgpt:subscription:v1',
  gallery: 'catgpt:gallery:v1',
  activeChatId: 'catgpt:active-chat:v1',
  computeSpend: 'catgpt:compute-spend:v1',
} as const;

export const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  theme: 'system',
  fontScale: 'default',
  bubbleStyle: 'minimal',
  autoReadback: false,
  reasoningExpandedByDefault: false,
  voiceMuted: false,
};

export const DEFAULT_SUBSCRIPTION: Subscription = {
  isPlus: false,
  planName: 'Free',
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}

export function loadChats(): Chat[] {
  const chats = readJson<Chat[]>(STORAGE_KEYS.chats, []);
  if (!Array.isArray(chats)) return [];
  const used = new Set<string>();
  return chats
    .filter((c) => !c.isTemporary)
    .map((c) => {
      let slug = c.slug && /^[a-f0-9]{16}$/i.test(c.slug) ? c.slug : '';
      while (!slug || used.has(slug)) {
        slug = createChatSlug();
      }
      used.add(slug);
      return { ...c, slug };
    });
}

export function saveChats(chats: Chat[]): void {
  writeJson(
    STORAGE_KEYS.chats,
    chats.filter((c) => !c.isTemporary),
  );
}

export function loadSettings(): Settings {
  const parsed = readJson<Partial<Settings>>(STORAGE_KEYS.settings, {});
  const merged = { ...DEFAULT_SETTINGS, ...parsed };
  const validLangs = new Set(['en', 'zh', 'ja', 'meow', 'twink', 'brainrot', 'corp', 'haiku', 'pirate']);
  if (!validLangs.has(merged.language)) {
    merged.language = 'en';
  }
  return merged;
}

export function saveSettings(settings: Settings): void {
  writeJson(STORAGE_KEYS.settings, settings);
}

export function loadSubscription(): Subscription {
  const parsed = readJson<Partial<Subscription>>(STORAGE_KEYS.subscription, {});
  const merged: Subscription = { ...DEFAULT_SUBSCRIPTION, ...parsed };
  if (!merged.isPlus) return DEFAULT_SUBSCRIPTION;

  // Migrate any legacy Basic / Pro plan names cleanly into the 2-tier Plus system
  const validIds = new Set(['weekly', 'monthly', 'yearly', 'lifetime']);
  const planId = merged.planId && validIds.has(merged.planId) ? merged.planId : 'monthly';
  const normalized: Subscription = {
    isPlus: true,
    planId,
    planName: 'CatGPT Plus',
    priceLabel: merged.priceLabel || '$9.99/month',
    since: merged.since ?? Date.now(),
    expiresAt:
      planId === 'lifetime'
        ? null
        : typeof merged.expiresAt === 'number'
          ? merged.expiresAt
          : Date.now() + 30 * 86_400_000,
  };

  if (isSubscriptionExpired(normalized)) {
    saveSubscription(DEFAULT_SUBSCRIPTION);
    return DEFAULT_SUBSCRIPTION;
  }
  return normalized;
}

export function saveSubscription(sub: Subscription): void {
  writeJson(STORAGE_KEYS.subscription, sub);
}

export function loadGallery(): GeneratedImage[] {
  const items = readJson<GeneratedImage[]>(STORAGE_KEYS.gallery, []);
  return Array.isArray(items) ? items : [];
}

export function saveGallery(items: GeneratedImage[]): void {
  writeJson(STORAGE_KEYS.gallery, items);
}

export function loadActiveChatId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(STORAGE_KEYS.activeChatId);
  } catch {
    return null;
  }
}

export function saveActiveChatId(id: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (id) window.localStorage.setItem(STORAGE_KEYS.activeChatId, id);
    else window.localStorage.removeItem(STORAGE_KEYS.activeChatId);
  } catch {
    // noop
  }
}

export function loadComputeSpend(): number {
  const val = readJson<number>(STORAGE_KEYS.computeSpend, 0);
  return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? val : 0;
}

export function saveComputeSpend(amount: number): void {
  writeJson(STORAGE_KEYS.computeSpend, Number(Math.max(0, amount).toFixed(2)));
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  try {
    Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // noop
  }
}
