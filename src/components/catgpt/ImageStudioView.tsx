import * as React from 'react';
import { motion } from 'motion/react';
import { Download, Image as ImageIcon, Loader2, Trash2 } from 'lucide-react';
import ScrollAnimator, { ScrollProgressBar } from '@/components/animations/ScrollAnimator';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress, Textarea } from '@/components/ui/primitives';
import type { GeneratedImage } from '@/lib/types';
import { cn, createId, formatTime } from '@/lib/utils';

const REVEAL_DELAY_MS = 5000;
const STAGES = [
  'Encoding prompt tokens…',
  'Initializing latent space…',
  'Running diffusion passes…',
  'Refining lighting and texture…',
  'Preparing final output…',
];

const ASPECT_OPTIONS = ['1:1', '4:3', '16:9'] as const;

const FALLBACK_CAT_SVGS = [
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#ebe6dc"/><path d="M180 340V170L245 215C265 208 282 204 300 204C318 204 335 208 355 215L420 170V340C420 368 398 390 370 390H230C202 390 180 368 180 340Z" fill="#fcfaf7" stroke="#1d1a16" stroke-width="5" stroke-linejoin="round"/><circle cx="255" cy="285" r="11" fill="#1d1a16"/><circle cx="345" cy="285" r="11" fill="#1d1a16"/><path d="M292 312L300 322L308 312" stroke="#c96442" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  )}`,
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#1d1a16"/><ellipse cx="300" cy="300" rx="140" ry="96" fill="#2e2a24"/><path d="M210 230L230 140L280 190Q300 182 320 190L370 140L390 230" fill="#efe9de"/><rect x="255" y="255" width="16" height="6" rx="3" fill="#1d1a16"/><rect x="329" y="255" width="16" height="6" rx="3" fill="#1d1a16"/><path d="M292 276Q300 286 308 276" stroke="#e08a66" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`,
  )}`,
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#f4f1ea"/><circle cx="300" cy="240" r="130" fill="#dbd4c6"/><path d="M225 270V170L268 202Q300 192 332 202L375 170V270Q375 332 300 332Q225 332 225 270Z" fill="#1d1a16"/><rect x="266" y="236" width="14" height="24" rx="7" fill="#f4f1ea"/><rect x="320" y="236" width="14" height="24" rx="7" fill="#f4f1ea"/><path d="M291 272Q300 268 309 272Q300 285 291 272Z" fill="#c96442"/></svg>`,
  )}`,
];

function getAspectClass(ratio: string): string {
  if (ratio === '1:1') return 'aspect-square';
  if (ratio === '16:9') return 'aspect-video';
  return 'aspect-[4/3]';
}

async function downloadImage(url: string, name: string): Promise<void> {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `${name.slice(0, 32).replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'catgpt-image'}.${blob.type.includes('svg') ? 'svg' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(blobUrl);
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

async function fetchRandomCatUrl(): Promise<string> {
  try {
    const res = await fetch('https://api.thecatapi.com/v1/images/search', {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Bad response');
    const data = (await res.json()) as Array<{ url?: string }>;
    if (data[0]?.url) return data[0].url;
    throw new Error('No url');
  } catch {
    try {
      const alt = await fetch('https://cataas.com/cat?json=true');
      if (alt.ok) {
        const json = (await alt.json()) as { url?: string };
        if (json.url) return json.url.startsWith('http') ? json.url : `https://cataas.com${json.url}`;
      }
    } catch {
      // fall through
    }
    return FALLBACK_CAT_SVGS[Math.floor(Math.random() * FALLBACK_CAT_SVGS.length)];
  }
}

interface ImageStudioViewProps {
  gallery: GeneratedImage[];
  onAddImage: (item: GeneratedImage) => void;
  onDeleteImage: (id: string) => void;
}

export function ImageStudioView({ gallery, onAddImage, onDeleteImage }: ImageStudioViewProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [prompt, setPrompt] = React.useState('');
  const [aspect, setAspect] = React.useState<(typeof ASPECT_OPTIONS)[number]>('4:3');
  const [generating, setGenerating] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [stageIndex, setStageIndex] = React.useState(0);
  const [previewItem, setPreviewItem] = React.useState<GeneratedImage | null>(null);
  const [isScrollable, setIsScrollable] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => setIsScrollable(el.scrollHeight > el.clientHeight + 40);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [gallery.length, generating]);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const handleGenerate = async () => {
    if (generating) return;
    const cleanPrompt = prompt.trim() || 'A serene cat beside a sunlit window';
    setGenerating(true);
    setProgress(4);
    setStageIndex(0);

    const started = performance.now();
    const urlPromise = fetchRandomCatUrl();

    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - started;
      const pct = Math.min(98, (elapsed / REVEAL_DELAY_MS) * 100);
      setProgress(pct);
      setStageIndex(Math.min(STAGES.length - 1, Math.floor((elapsed / REVEAL_DELAY_MS) * STAGES.length)));
    }, 100);

    const [url] = await Promise.all([
      urlPromise,
      new Promise((resolve) => window.setTimeout(resolve, REVEAL_DELAY_MS)),
    ]);

    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const durationMs = Math.round(performance.now() - started);
    setProgress(100);

    onAddImage({
      id: createId('img'),
      prompt: cleanPrompt,
      url,
      createdAt: Date.now(),
      durationMs,
      aspectRatio: aspect,
      modelLabel: 'CatGPT Vision',
    });

    setGenerating(false);
    setPrompt('');
  };

  return (
    <div className='relative flex min-h-0 flex-1 flex-col'>
      {isScrollable && (
        <ScrollProgressBar
          root={scrollRef}
          thickness={2}
          trackOpacity={0.04}
          className='!absolute inset-x-0 top-0 z-10 !bg-accent-brand'
        />
      )}

      <div ref={scrollRef} className='cat-scroll flex-1 overflow-y-auto px-4 pb-12 pt-4 sm:px-8'>
        <div className='mx-auto flex w-full max-w-[920px] flex-col gap-8'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-1'>
              <h2 className='font-serif text-[28px] font-normal tracking-[-0.02em] text-text'>
                Image studio
              </h2>
              <p className='text-sm text-text-secondary'>
                Describe the scene, lighting, and composition you want to generate.
              </p>
            </div>

            <div className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-4'>
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder='A quiet studio portrait lit by afternoon window light'
                className='border-0 bg-transparent p-0 focus-visible:ring-0'
              />

              <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3'>
                <div className='flex items-center gap-1'>
                  {ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type='button'
                      onClick={() => setAspect(opt)}
                      className={cn(
                        'h-7 cursor-pointer rounded-[7px] px-2.5 font-mono text-xs tabular-nums transition-[color,background-color,border-color] duration-[140ms]',
                        aspect === opt
                          ? 'border border-border-strong bg-surface-raised text-text'
                          : 'border border-transparent text-text-muted hover:text-text',
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <Button onClick={handleGenerate} disabled={generating} size='sm'>
                  {generating ? (
                    <>
                      <Loader2 className='size-3.5 animate-spin' strokeWidth={1.6} />
                      <span>Generating…</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className='size-3.5' strokeWidth={1.5} />
                      <span>Generate</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {generating && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className='flex flex-col items-center justify-center gap-4 rounded-[16px] border border-border bg-surface px-6 py-14 text-center'
            >
              <div className='relative flex h-12 w-12 items-center justify-center rounded-full border border-border-strong'>
                <svg className='h-12 w-12 -rotate-90' viewBox='0 0 48 48'>
                  <circle
                    cx='24'
                    cy='24'
                    r='20'
                    fill='none'
                    stroke='var(--surface-raised)'
                    strokeWidth='3'
                  />
                  <circle
                    cx='24'
                    cy='24'
                    r='20'
                    fill='none'
                    stroke='var(--accent-brand)'
                    strokeWidth='3'
                    strokeLinecap='round'
                    strokeDasharray={125.66}
                    strokeDashoffset={125.66 - (125.66 * progress) / 100}
                    style={{ transition: 'stroke-dashoffset 120ms linear' }}
                  />
                </svg>
                <span className='absolute font-mono text-[10px] text-text-muted tabular-nums'>
                  {Math.round(progress)}%
                </span>
              </div>

              <div className='flex flex-col gap-1'>
                <div className='text-sm font-medium text-text'>{STAGES[stageIndex]}</div>
                <div className='mx-auto mt-1 w-56'>
                  <Progress value={progress} />
                </div>
              </div>
            </motion.div>
          )}

          <div className='flex flex-col gap-3'>
            <div className='flex items-center justify-between'>
              <h3 className='text-xs font-medium text-text-muted'>
                Gallery · <span className='font-mono tabular-nums'>{gallery.length}</span>
              </h3>
            </div>

            {gallery.length === 0 ? (
              <div className='rounded-[14px] border border-dashed border-border-strong px-6 py-12 text-center text-sm text-text-muted'>
                No generated images yet.
              </div>
            ) : (
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                {gallery.map((item, idx) => (
                  <ScrollAnimator
                    key={item.id}
                    inView='up'
                    duration={0.32}
                    delay={Math.min(idx * 0.04, 0.2)}
                    root={scrollRef}
                    once
                  >
                    <article className='group flex flex-col overflow-hidden rounded-[14px] border border-border bg-surface'>
                      <button
                        type='button'
                        onClick={() => setPreviewItem(item)}
                        className={cn(
                          'relative w-full cursor-pointer overflow-hidden bg-surface-raised focus-visible:outline-2 focus-visible:outline-ring',
                          getAspectClass(item.aspectRatio),
                        )}
                      >
                        <img
                          src={item.url}
                          alt={item.prompt}
                          loading='lazy'
                          className='h-full w-full object-cover transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]'
                        />
                      </button>

                      <div className='flex items-start justify-between gap-2 p-3'>
                        <div className='min-w-0 flex-1'>
                          <p className='truncate text-xs font-medium text-text'>{item.prompt}</p>
                          <p className='mt-0.5 font-mono text-[11px] text-text-muted tabular-nums'>
                            {item.aspectRatio} · {(item.durationMs / 1000).toFixed(1)}s · {formatTime(item.createdAt)}
                          </p>
                        </div>

                        <button
                          type='button'
                          aria-label='Delete image'
                          onClick={() => onDeleteImage(item.id)}
                          className='inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-text-muted transition-[color,background-color] duration-[140ms] hover:bg-error-bg hover:text-destructive'
                        >
                          <Trash2 className='size-3.5' strokeWidth={1.5} />
                        </button>
                      </div>
                    </article>
                  </ScrollAnimator>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={Boolean(previewItem)} onOpenChange={(o) => !o && setPreviewItem(null)}>
        {previewItem && (
          <DialogContent className='max-w-2xl' onClose={() => setPreviewItem(null)}>
            <DialogHeader>
              <DialogTitle className='truncate pr-8'>{previewItem.prompt}</DialogTitle>
            </DialogHeader>
            <DialogBody className='flex flex-col gap-3 p-4'>
              <img
                src={previewItem.url}
                alt={previewItem.prompt}
                className='max-h-[60dvh] w-full rounded-[10px] border border-border bg-surface-raised object-contain'
              />
              <div className='flex items-center justify-between text-xs text-text-muted'>
                <span className='font-mono tabular-nums'>
                  {previewItem.modelLabel} · {(previewItem.durationMs / 1000).toFixed(1)}s
                </span>
                <button
                  type='button'
                  onClick={() => downloadImage(previewItem.url, previewItem.prompt)}
                  className='inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-border px-2.5 py-1 text-text transition-colors hover:bg-surface-raised'
                >
                  <Download className='size-3.5' strokeWidth={1.5} />
                  <span>Download</span>
                </button>
              </div>
            </DialogBody>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
