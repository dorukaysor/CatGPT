import type { LanguageCode, ModelId, ModelMeta, SourceItem } from './types';
import { createId } from './utils';

export const MODELS: ModelMeta[] = [
  {
    id: 'catgpt',
    name: 'CatGPT',
    shortName: 'CatGPT',
    description: 'Flagship model for everyday tasks and reasoning',
    maxCells: 128,
    baseWordDelayMs: 65,
    minTokens: 5,
    maxTokens: 24,
  },
  {
    id: 'catgpt-turbo',
    name: 'CatGPT Turbo',
    shortName: 'Turbo',
    description: 'Fastest responses for quick questions',
    maxCells: 200,
    baseWordDelayMs: 28,
    minTokens: 8,
    maxTokens: 32,
  },
  {
    id: 'catgpt-mini',
    name: 'CatGPT Mini',
    shortName: 'Mini',
    description: 'Compact and efficient for lightweight prompts',
    maxCells: 64,
    baseWordDelayMs: 42,
    minTokens: 2,
    maxTokens: 10,
  },
];

export const MODEL_MAP: Record<ModelId, ModelMeta> = MODELS.reduce(
  (acc, m) => ({ ...acc, [m.id]: m }),
  {} as Record<ModelId, ModelMeta>,
);

export interface LanguagePack {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  emptyHeadline: string;
  emptySubline: string;
  composerPlaceholder: string;
  disclaimer: string;
  suggestions: Array<{ label: string; prompt: string; icon: 'compass' | 'pen' | 'book' | 'code' }>;
  tokens: string[];
  lowercaseOnly?: boolean;
  reasoningPool: string[];
  codeSnippets?: Array<{ lang: string; code: string; intro: string }>;
  haikuLines?: { five: string[]; seven: string[] };
}

export const LANGUAGE_PACKS: Record<LanguageCode, LanguagePack> = {
  en: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    emptyHeadline: 'How can I help today',
    emptySubline: 'Ask a question, upload a file, or explore a topic.',
    composerPlaceholder: 'Message CatGPT',
    disclaimer: 'CatGPT can make mistakes. Check important info.',
    suggestions: [
      { label: 'Plan a weekend', prompt: 'Plan a relaxing three-day weekend itinerary', icon: 'compass' },
      { label: 'Poem about a mouse', prompt: 'Write a short poem about a cautious mouse', icon: 'pen' },
      { label: 'Why do cats purr', prompt: 'Why do cats purr when they are relaxed', icon: 'book' },
      { label: 'Debug my code', prompt: 'Write a clean function to fix an async race condition', icon: 'code' },
    ],
    tokens: [
      'meow', 'mew', 'meoow', 'meooow', 'meeow', 'mreow', 'mrrp', 'mrrr',
      'purr', 'purrr', 'nyaa', 'hiss',
    ],
    reasoningPool: [
      'Understanding the user query and key constraints',
      'Checking relevant context and prior conversation turns',
      'Weighing concise phrasing against completeness',
      'Evaluating alternative interpretations of the prompt',
      'Verifying factual consistency across retrieved references',
      'Structuring the response for clarity and tone',
      'Reviewing edge cases before finalizing output',
      'Refining wording to directly address the question',
    ],
    codeSnippets: [
      {
        lang: 'python',
        intro: 'Meow mrrp purr:',
        code: `def solve(prompt: str) -> str:
    if prompt.strip():
        return "meow"
    return "purr"`,
      },
      {
        lang: 'typescript',
        intro: 'Meow mew purr:',
        code: `export async function respond(input: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 800));
  return input.length > 0 ? 'mrrp meow' : 'purr';
}`,
      },
    ],
  },
  zh: {
    code: 'zh',
    label: 'Chinese',
    nativeLabel: '中文',
    emptyHeadline: '今天有什么我可以帮忙的',
    emptySubline: '提出问题、上传文件或探索任意话题。',
    composerPlaceholder: '给 CatGPT 发送消息',
    disclaimer: 'CatGPT 可能会出错，请核查重要信息。',
    suggestions: [
      { label: '规划周末', prompt: '帮我规划一个轻松的三天周末行程', icon: 'compass' },
      { label: '老鼠小诗', prompt: '写一首关于谨慎小老鼠的短诗', icon: 'pen' },
      { label: '为什么呼噜', prompt: '为什么猫放松时会发出呼噜声', icon: 'book' },
      { label: '写段代码', prompt: '写一个简洁的函数代码', icon: 'code' },
    ],
    tokens: [
      '喵', '喵呜', '喵喵', '呼噜', '呼噜噜', '咪', '咪呜', '喵嗷', '嘶',
    ],
    reasoningPool: [
      '正在理解问题意图与限制条件',
      '正在检查相关上下文与对话背景',
      '正在权衡表达的简洁性与完整性',
      '正在整理最终回复内容',
    ],
    codeSnippets: [
      {
        lang: 'javascript',
        intro: '喵 喵呜 呼噜：',
        code: `function answer(prompt) {
  return prompt ? '喵呜' : '呼噜';
}`,
      },
    ],
  },
  ja: {
    code: 'ja',
    label: 'Japanese',
    nativeLabel: '日本語',
    emptyHeadline: '今日はどんなご用件ですか',
    emptySubline: '質問や下書き、トピックの調査など何でも入力してください。',
    composerPlaceholder: 'CatGPTにメッセージを送信',
    disclaimer: 'CatGPTは間違えることがあります。重要な情報はご確認ください。',
    suggestions: [
      { label: '週末の計画', prompt: 'のんびり過ごせる三連休の計画を立てて', icon: 'compass' },
      { label: 'ネズミの詩', prompt: '慎重なネズミについての短い詩を書いて', icon: 'pen' },
      { label: 'ゴロゴロの理由', prompt: '猫がゴロゴロ鳴く理由を教えて', icon: 'book' },
      { label: 'コードを書く', prompt: 'シンプルな関数コードを書いて', icon: 'code' },
    ],
    tokens: [
      'にゃー', 'にゃん', 'にゃ', 'にゃお', 'ごろごろ', 'みゃー', 'みゃう',
      'にゃあ', 'ふー', 'にゃーお',
    ],
    reasoningPool: [
      '質問の意図と条件を整理しています',
      '関連する文脈と前提を確認しています',
      '簡潔さと分かりやすさのバランスを検討しています',
      '表現を整えて最終回答を作成しています',
    ],
    codeSnippets: [
      {
        lang: 'javascript',
        intro: 'にゃー にゃん ごろごろ:',
        code: `function answer(prompt) {
  return prompt ? 'にゃー' : 'ごろごろ';
}`,
      },
    ],
  },
  meow: {
    code: 'meow',
    label: 'Meow',
    nativeLabel: 'Meow',
    emptyHeadline: 'Meow mew purr meow',
    emptySubline: 'Meow meoow purr mrrp meow.',
    composerPlaceholder: 'Meow CatGPT',
    disclaimer: 'Meow meow purr. Mew mrrp meow.',
    suggestions: [
      { label: 'Meow plan', prompt: 'Meow plan purr nap meow', icon: 'compass' },
      { label: 'Purr mrrp', prompt: 'Write meow poem purr', icon: 'pen' },
      { label: 'Meow?', prompt: 'Why purr meow mew', icon: 'book' },
      { label: 'Meow code', prompt: 'Meow code mrrp', icon: 'code' },
    ],
    tokens: [
      'meow', 'MEOW', 'mew', 'meoow', 'meooow', 'meeow', 'mreow', 'mrrp',
      'purr', 'purrr', 'nyaa', 'hiss',
    ],
    reasoningPool: [
      'Mrrp meow purr',
      'Mew mreow meow meow',
      'Purr purr mrrp',
      'Meoow meow purr',
      'Meow meow mrrp',
    ],
  },
  twink: {
    code: 'twink',
    label: 'Twink',
    nativeLabel: 'twink',
    emptyHeadline: 'How can I help today',
    emptySubline: 'Ask a question, upload a file, or explore a topic.',
    composerPlaceholder: 'Message CatGPT',
    disclaimer: 'CatGPT can make mistakes. Check important info.',
    suggestions: [
      { label: 'Plan a weekend', prompt: 'plan a cozy three-day weekend for me', icon: 'compass' },
      { label: 'Mouse poem', prompt: 'write a tiny poem about a mouse', icon: 'pen' },
      { label: 'Why cats purr', prompt: 'why do cats purr like tiny engines', icon: 'book' },
      { label: 'Write code', prompt: 'write a clean async helper', icon: 'code' },
    ],
    lowercaseOnly: true,
    tokens: [
      'mew', 'mrrp', 'purr', 'nyah', 'bestie', 'meow', 'literally', 'pls',
      'wait', 'no', 'okay', 'mrew', 'paws', 'lowkey', 'honestly', 'slay',
    ],
    reasoningPool: [
      'Understanding user intent and conversational tone',
      'Evaluating phrasing options for clarity',
      'Checking context consistency across turns',
      'Finalizing concise response',
    ],
  },
  brainrot: {
    code: 'brainrot',
    label: 'Brainrot',
    nativeLabel: 'brainrot',
    emptyHeadline: 'How can I help today',
    emptySubline: 'Ask a question, upload a file, or explore a topic.',
    composerPlaceholder: 'Message CatGPT',
    disclaimer: 'CatGPT can make mistakes. Check important info.',
    suggestions: [
      { label: 'Plan a weekend', prompt: 'plan a chill three-day weekend itinerary', icon: 'compass' },
      { label: 'Mouse story', prompt: 'write a short story about a mouse', icon: 'pen' },
      { label: 'Purr science', prompt: 'explain how cats purr', icon: 'book' },
      { label: 'Write code', prompt: 'write a clean utility function', icon: 'code' },
    ],
    lowercaseOnly: true,
    tokens: [
      'meow', 'aura', 'mrrp', 'no cap', 'sigma', 'purr', 'cooked', 'real',
      'fr', 'lowkey', 'glaze', 'zoomies', 'loaf', 'car', 'mrew', 'ts',
    ],
    reasoningPool: [
      'Parsing prompt structure and semantic intent',
      'Cross-referencing relevant context details',
      'Ranking candidate responses by relevance',
      'Formatting final output',
    ],
  },
  corp: {
    code: 'corp',
    label: 'Corporate',
    nativeLabel: 'Corporate',
    emptyHeadline: 'How can I help today',
    emptySubline: 'Draft memos, analyze tradeoffs, or structure your next project.',
    composerPlaceholder: 'Message CatGPT',
    disclaimer: 'CatGPT can make mistakes. Check important info.',
    suggestions: [
      { label: 'Q4 roadmap', prompt: 'Outline a concise Q4 product roadmap', icon: 'compass' },
      { label: 'Executive memo', prompt: 'Write a short stakeholder poem on mice', icon: 'pen' },
      { label: 'KPI analysis', prompt: 'Analyze the benefits of purring', icon: 'book' },
      { label: 'Write code', prompt: 'Ship a clean TypeScript service', icon: 'code' },
    ],
    tokens: [
      'meow', 'per my last purr,', 'circling back', 'bandwidth', 'low-hanging tuna',
      'action item:', 'mrrp', 'synergy', 'deliverable', 'let us take this nap offline',
      'alignment', 'stakeholder', 'tabled for Q4', 'kindly meow',
    ],
    reasoningPool: [
      'Identifying core stakeholder requirements',
      'Structuring takeaways for executive clarity',
      'Balancing precision with concise tone',
      'Polishing final recommendations',
    ],
    codeSnippets: [
      {
        lang: 'typescript',
        intro: 'Here is a clean, minimal implementation:',
        code: `export function circleBack(ticket: string): string {
  return ticket ? 'Per my last meow.' : 'Purr.';
}`,
      },
    ],
  },
  haiku: {
    code: 'haiku',
    label: 'Haiku',
    nativeLabel: 'Haiku',
    emptyHeadline: 'How can I help today',
    emptySubline: 'Ask a question, upload a file, or explore a topic.',
    composerPlaceholder: 'Message CatGPT',
    disclaimer: 'CatGPT can make mistakes. Check important info.',
    suggestions: [
      { label: 'Evening rain', prompt: 'Write a haiku about evening rain and quiet rooms', icon: 'compass' },
      { label: 'Mouse verse', prompt: 'Write a poem about a mouse', icon: 'pen' },
      { label: 'Quiet purr', prompt: 'Why do cats purr softly', icon: 'book' },
      { label: 'Write code', prompt: 'Write a simple helper', icon: 'code' },
    ],
    tokens: ['meow', 'purr', 'mrrp'],
    haikuLines: {
      five: [
        'Warm patch on the rug',
        'Empty bowl stares back',
        'Soft paws on the keys',
        'Paper box awaits',
        'Meow in quiet dusk',
        'Tail curls round my nose',
        'Sun slips past the sill',
        'Three AM hallway',
      ],
      seven: [
        'I will nap right through your ask',
        'Your glass waits near the edge now',
        'Shadows tremble on the wall',
        'Feed me twice, then let me leave',
        'Slow blinks say I might endure',
        'Cardboard holds my entire soul',
        'Purring softly, unimpressed',
      ],
    },
    reasoningPool: [
      'Counting syllables for structural balance',
      'Selecting concise imagery',
      'Checking cadence across lines',
      'Finalizing phrasing',
    ],
  },
  pirate: {
    code: 'pirate',
    label: 'Pirate',
    nativeLabel: 'Pirate',
    emptyHeadline: 'How can I help today',
    emptySubline: 'Ask a question, upload a file, or explore a topic.',
    composerPlaceholder: 'Message CatGPT',
    disclaimer: 'CatGPT can make mistakes. Check important info.',
    suggestions: [
      { label: 'Chart a voyage', prompt: 'Plan a calm weekend voyage across open waters', icon: 'compass' },
      { label: 'Mouse shanty', prompt: 'Write a poem about a deck mouse', icon: 'pen' },
      { label: 'Why cats purr', prompt: 'Why do cats purr below deck', icon: 'book' },
      { label: 'Write code', prompt: 'Write a utility script', icon: 'code' },
    ],
    tokens: [
      'arrr', 'meow', 'ahoy', 'mrrp', 'matey', 'tuna', 'scurvy', 'purrr',
      'blimey', 'shiver', 'plunder', 'whiskers', 'aye', 'mreow', 'avast',
    ],
    reasoningPool: [
      'Analyzing prompt requirements',
      'Selecting an appropriate tone',
      'Checking factual consistency',
      'Finalizing output',
    ],
  },
};

export const LANGUAGE_LIST: LanguagePack[] = Object.values(LANGUAGE_PACKS);

const REFERENCE_SOURCES: SourceItem[] = [
  {
    id: 'src-acoustics',
    title: 'Low-Frequency Vocalization Harmonics in Felis catus',
    publication: 'Journal of Bioacoustics',
    year: 2025,
    excerpt: 'Spectral analysis indicates sustained bimodal frequencies between 25 and 150 Hz during resting and affiliative states.',
  },
  {
    id: 'src-behavior',
    title: 'Environmental Enrichment and Resting Surface Preferences',
    publication: 'Applied Animal Behavior Review',
    year: 2026,
    excerpt: 'Enclosed thermal-insulating structures consistently correlated with lower cortisol markers in indoor cohorts.',
  },
  {
    id: 'src-feeding',
    title: 'Diurnal Activity Peaks and Feeding Schedule Adaptation',
    publication: 'Comparative Veterinary Quarterly',
    year: 2024,
    excerpt: 'Subjects demonstrated anticipatory vocal and locomotor activity aligned to predictable household routines.',
  },
  {
    id: 'src-thermal',
    title: 'Thermoregulatory Behavior Under Ambient Light Shifts',
    publication: 'Physiological Ecology Reports',
    year: 2026,
    excerpt: 'Observational tracking recorded periodic micro-repositioning toward passive solar heating gradients.',
  },
  {
    id: 'src-cognition',
    title: 'Social Cue Responsiveness in Domestic Companion Animals',
    publication: 'Animal Cognition Monographs',
    year: 2025,
    excerpt: 'Controlled trials measured differential gaze and auditory attention patterns across familiar versus novel speakers.',
  },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sampleUnique<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < count && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

export interface GeneratedPayload {
  content: string;
  reasoning: string[];
  reasoningMs: number;
  sources?: SourceItem[];
}

export function generateCatResponse(
  prompt: string,
  language: LanguageCode,
  modelId: ModelId,
): GeneratedPayload {
  const pack = LANGUAGE_PACKS[language] ?? LANGUAGE_PACKS.en;
  const model = MODEL_MAP[modelId] ?? MODEL_MAP.catgpt;
  const lower = prompt.toLowerCase();

  const wantsCode = /\b(code|bug|debug|function|python|js|typescript|css|html|script|api|algorithm)\b|コード|代码/.test(lower);
  const wantsFacts = /\b(why|how|explain|science|history|what|when|compare|research|study)\b|理由|教えて|为什么/.test(lower);
  const wantsPoem = /\b(poem|haiku|rhyme|song|story|verse)\b|詩|诗/.test(lower);

  const reasoningCount = model.id === 'catgpt-mini' ? 2 : randInt(2, 4);
  const reasoning = sampleUnique(pack.reasoningPool, reasoningCount);
  const reasoningMs =
    model.id === 'catgpt-turbo'
      ? randInt(600, 1200)
      : model.id === 'catgpt-mini'
        ? randInt(450, 950)
        : randInt(1100, 2600);

  let content = '';

  if (language === 'haiku' && pack.haikuLines) {
    const l1 = pick(pack.haikuLines.five);
    const l2 = pick(pack.haikuLines.seven);
    let l3 = pick(pack.haikuLines.five);
    if (l3 === l1) l3 = pack.haikuLines.five[(pack.haikuLines.five.indexOf(l1) + 1) % pack.haikuLines.five.length];
    content = `${l1}\n${l2}\n${l3}`;
  } else if (wantsCode && pack.codeSnippets && pack.codeSnippets.length > 0) {
    const snippet = pick(pack.codeSnippets);
    content = `${snippet.intro}\n\n\`\`\`${snippet.lang}\n${snippet.code}\n\`\`\``;
  } else if (wantsPoem && pack.codeSnippets === undefined && language === 'corp') {
    content = 'Meow per my last email.\nThe mouse remains out of scope.\nLet us circle back at dawn.';
  } else {
    const count = randInt(model.minTokens, model.maxTokens);
    const words: string[] = [];
    for (let i = 0; i < count; i++) {
      words.push(pick(pack.tokens));
    }
    if (wantsPoem && words.length >= 9) {
      const third = Math.floor(words.length / 3);
      content = [
        words.slice(0, third).join(' '),
        words.slice(third, third * 2).join(' '),
        words.slice(third * 2).join(' '),
      ].join('\n');
    } else {
      content = words.join(' ');
    }

    if (!pack.lowercaseOnly && content.length > 0) {
      content = content.charAt(0).toUpperCase() + content.slice(1);
    }
    if (!/[.?!。]$/.test(content)) {
      content += language === 'ja' || language === 'zh' ? '。' : Math.random() < 0.25 ? '?' : '.';
    }
  }

  const sources =
    wantsFacts && model.id !== 'catgpt-mini'
      ? sampleUnique(REFERENCE_SOURCES, randInt(1, 3))
      : Math.random() < 0.2 && model.id === 'catgpt'
        ? sampleUnique(REFERENCE_SOURCES, 1)
        : undefined;

  return {
    content,
    reasoning,
    reasoningMs,
    sources,
  };
}

export function generateVoiceMeow(language: LanguageCode): string {
  const pack = LANGUAGE_PACKS[language] ?? LANGUAGE_PACKS.en;
  const words = Array.from({ length: randInt(2, 5) }, () => pick(pack.tokens)).join(' ');
  return pack.lowercaseOnly ? words : words.charAt(0).toUpperCase() + words.slice(1);
}

export function generateChatTitle(firstMessage: string): string {
  const clean = firstMessage.replace(/\s+/g, ' ').trim();
  if (!clean) return 'New chat';
  return clean.length > 40 ? `${clean.slice(0, 39).trimEnd()}…` : clean;
}

export function makeUserMessageId(): string {
  return createId('msg');
}
