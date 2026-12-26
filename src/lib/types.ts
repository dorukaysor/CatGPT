export type ModelId = 'catgpt' | 'catgpt-turbo' | 'catgpt-mini';

export type LanguageCode =
  | 'en'
  | 'zh'
  | 'ja'
  | 'meow'
  | 'twink'
  | 'brainrot'
  | 'corp'
  | 'haiku'
  | 'pirate';

export type ThemeMode = 'light' | 'dark' | 'system';
export type FontScale = 'compact' | 'default' | 'large';
export type BubbleStyle = 'minimal' | 'bubble';
export type ActiveView =
  | 'chat'
  | 'image-studio'
  | 'gpt-year'
  | 'gpt-height'
  | 'gpt-calculator'
  | 'gpt-coin'
  | 'gpt-awake'
  | 'gpt-password'
  | 'gpt-friday'
  | 'gpt-battery'
  | 'gpt-meeting'
  | 'gpt-speed'
  | 'gpt-color'
  | 'gpt-age'
  | 'gpt-document';

export interface ModelMeta {
  id: ModelId;
  name: string;
  shortName: string;
  description: string;
  maxCells: number;
  baseWordDelayMs: number;
  minTokens: number;
  maxTokens: number;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'file';
  url: string;
  size: number;
}

export interface SourceItem {
  id: string;
  title: string;
  publication: string;
  year: number;
  excerpt: string;
}

export interface MessageVersion {
  id: string;
  content: string;
  reasoning?: string[];
  reasoningMs?: number;
  sources?: SourceItem[];
  createdAt: number;
  modelId: ModelId;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: Attachment[];
  versions?: MessageVersion[];
  activeVersionIndex?: number;
  feedback?: 'up' | 'down' | null;
  createdAt: number;
  isVoice?: boolean;
  modelId?: ModelId;
}

export interface Chat {
  id: string;
  slug: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  modelId: ModelId;
  isTemporary?: boolean;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  url: string;
  createdAt: number;
  durationMs: number;
  aspectRatio: string;
  modelLabel: string;
}

export interface Settings {
  language: LanguageCode;
  theme: ThemeMode;
  fontScale: FontScale;
  bubbleStyle: BubbleStyle;
  autoReadback: boolean;
  reasoningExpandedByDefault: boolean;
  voiceMuted: boolean;
}

export type PlusPlanId = 'weekly' | 'monthly' | 'yearly' | 'lifetime';

export interface Subscription {
  isPlus: boolean;
  planId?: PlusPlanId;
  planName: string;
  priceLabel?: string;
  since?: number;
  /** Unix ms timestamp when plan expires. `null` or `undefined` means never (lifetime). */
  expiresAt?: number | null;
}
