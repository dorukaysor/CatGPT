import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calculator, CalendarClock, Check, CreditCard, Delete, Loader2, Lock, Receipt, RotateCcw, Ruler, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge, Input, Progress } from '@/components/ui/primitives';
import { evaluateExpression, type CalcResult } from '@/lib/calculator';
import { PLUS_PLANS, type PlusPlanSpec } from '@/lib/plans';
import { loadComputeSpend, saveComputeSpend } from '@/lib/storage';
import type { ActiveView, PlusPlanId } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  AgeVerifier,
  AwakeDetector,
  BatteryEstimator,
  CoinFlipOracle,
  ColorPickerAI,
  DocumentAnalyzer,
  InternetSpeedTest,
  IsItFridayEngine,
  MeetingSummarizer,
  PasswordStrengthAnalyzer,
} from './ExtraGptTools';

const EASE = [0.22, 1, 0.36, 1] as const;

const CONFETTI_COLORS = ['#c96442', '#e08a66', '#4cc38a', '#1d1a16', '#d4b477', '#7ab0d9'];

function ConfettiBurst({ active }: { active: boolean }) {
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 64 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(Math.random() * 0.35).toFixed(2)}s`,
        duration: `${(1.8 + Math.random() * 1).toFixed(2)}s`,
        drift: `${Math.round((Math.random() - 0.5) * 180)}px`,
        rotate: `${Math.round((Math.random() - 0.5) * 900)}deg`,
      })),
    [],
  );

  if (!active) return null;

  return (
    <div className='pointer-events-none fixed inset-0 z-[var(--z-toast)] overflow-hidden' aria-hidden='true'>
      {pieces.map((p) => (
        <span
          key={p.id}
          className='cat-confetti-piece absolute top-0 block h-2.5 w-1.5 rounded-[1px]'
          style={
            {
              left: p.left,
              backgroundColor: p.color,
              animationDelay: p.delay,
              '--cf-d': p.duration,
              '--cf-x': p.drift,
              '--cf-r': p.rotate,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. Next Year Predictor
// ---------------------------------------------------------------------------

function NextYearPredictor({
  isPlus,
  onOpenPaywall,
}: {
  isPlus: boolean;
  onOpenPaywall: () => void;
}) {
  const currentYear = new Date().getFullYear();
  const [input, setInput] = React.useState(String(currentYear));
  const [loading, setLoading] = React.useState(false);
  const [stage, setStage] = React.useState(0);
  const [error, setError] = React.useState('');
  const [result, setResult] = React.useState<number | null>(null);
  const [showUpgradePrompt, setShowUpgradePrompt] = React.useState(false);
  const [requestedYear, setRequestedYear] = React.useState<number | null>(null);

  const stages = [
    'Analyzing temporal sequence…',
    'Cross-checking calendar alignment…',
    'Finalizing forecast…',
  ];

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    const num = Number(input.trim());
    if (!Number.isInteger(num) || num < currentYear) {
      setError(`Please enter ${currentYear} or a later calendar year.`);
      return;
    }

    if (num > currentYear && !isPlus) {
      setRequestedYear(num);
      setShowUpgradePrompt(true);
      return;
    }

    setLoading(true);
    setStage(0);

    for (let i = 0; i < stages.length; i++) {
      setStage(i);
      await new Promise((r) => window.setTimeout(r, 2000));
    }

    setResult(num + 1);
    setLoading(false);
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1.5'>
        <div className='inline-flex items-center gap-2 text-text-muted'>
          <CalendarClock className='size-4' strokeWidth={1.5} />
          <span className='text-xs font-medium'>GPT</span>
        </div>
        <h2 className='font-serif text-[30px] font-normal tracking-[-0.02em] text-text'>
          Next year predictor
        </h2>
        <p className='text-sm text-text-secondary'>
          Enter a year to compute the upcoming calendar year.
        </p>
      </div>

      <form onSubmit={run} className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <label htmlFor='year-input' className='text-xs font-medium text-text-secondary'>
          Current year
        </label>
        <div className='flex gap-2'>
          <Input
            id='year-input'
            inputMode='numeric'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={String(currentYear)}
            className='font-mono tabular-nums'
          />
          <Button type='submit' disabled={loading}>
            {loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Predict'}
          </Button>
        </div>
        {error && <p className='text-xs text-destructive'>{error}</p>}
      </form>

      <AnimatePresence mode='wait'>
        {loading && (
          <motion.div
            key='loading'
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className='flex flex-col gap-3 rounded-[14px] border border-border bg-surface p-5'
          >
            <div className='text-sm font-medium text-text'>{stages[stage]}</div>
            <Progress value={((stage + 1) / stages.length) * 100} />
          </motion.div>
        )}

        {result !== null && !loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col items-start gap-1 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <span className='text-xs text-text-muted'>Projected next year</span>
            <span className='font-serif text-[52px] font-normal leading-none tracking-[-0.02em] text-text tabular-nums'>
              {result}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Plus upgrade gate for future years */}
      <Dialog open={showUpgradePrompt} onOpenChange={setShowUpgradePrompt}>
        <DialogContent className='max-w-md' onClose={() => setShowUpgradePrompt(false)}>
          <DialogHeader>
            <DialogTitle>Chronology limit reached</DialogTitle>
            <DialogDescription>
              Forecasting beyond {currentYear} exceeds your plan&apos;s temporal compute.
            </DialogDescription>
          </DialogHeader>

          <DialogBody className='flex flex-col gap-3.5 text-sm leading-relaxed text-text-secondary'>
            <p>
              Free accounts run on our standard model, which is calibrated strictly through{' '}
              <span className='font-mono text-text tabular-nums'>{currentYear}</span>. Predicting what follows{' '}
              <span className='font-mono text-text tabular-nums'>{requestedYear ?? currentYear + 1}</span>{' '}
              requires frontier-grade arithmetic reserved for Plus subscribers.
            </p>
            <p className='text-xs text-text-muted'>
              Upgrade to unlock higher models and access next year&apos;s technology today.
            </p>
          </DialogBody>

          <DialogFooter>
            <Button variant='outline' size='sm' onClick={() => setShowUpgradePrompt(false)}>
              Stay in {currentYear}
            </Button>
            <Button
              size='sm'
              onClick={() => {
                setShowUpgradePrompt(false);
                onOpenPaywall();
              }}
            >
              <Sparkles className='size-3.5' strokeWidth={1.5} />
              <span>Upgrade to Plus</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. Height Counter
// ---------------------------------------------------------------------------

function HeightCounter() {
  const [height, setHeight] = React.useState('');
  const [unit, setUnit] = React.useState<'cm' | 'ft'>('cm');
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<{ value: string; note: string } | null>(null);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = height.trim();
    if (!cleaned) return;
    setLoading(true);
    setResult(null);

    await new Promise((r) => window.setTimeout(r, 1800));

    const numeric = parseFloat(cleaned);
    let note = 'Recorded within the standard adult stature range.';
    if (Number.isFinite(numeric)) {
      if ((unit === 'cm' && numeric < 160) || (unit === 'ft' && numeric < 5.25)) {
        note = 'Compact stature — below the median reference range.';
      } else if ((unit === 'cm' && numeric >= 188) || (unit === 'ft' && numeric >= 6.15)) {
        note = 'Tall stature — above the median reference range.';
      }
    }

    setResult({ value: `${cleaned} ${unit}`, note });
    setLoading(false);
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1.5'>
        <div className='inline-flex items-center gap-2 text-text-muted'>
          <Ruler className='size-4' strokeWidth={1.5} />
          <span className='text-xs font-medium'>GPT</span>
        </div>
        <h2 className='font-serif text-[30px] font-normal tracking-[-0.02em] text-text'>
          Height counter
        </h2>
        <p className='text-sm text-text-secondary'>
          Enter your measurement to generate a stature summary.
        </p>
      </div>

      <form onSubmit={run} className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <label htmlFor='height-input' className='text-xs font-medium text-text-secondary'>
          Your height
        </label>
        <div className='flex flex-wrap gap-2 sm:flex-nowrap'>
          <Input
            id='height-input'
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder={unit === 'cm' ? '174' : '5.8'}
            className='font-mono tabular-nums'
          />
          <div className='inline-flex rounded-[9px] border border-border bg-surface-raised p-1'>
            {(['cm', 'ft'] as const).map((u) => (
              <button
                key={u}
                type='button'
                onClick={() => setUnit(u)}
                className={cn(
                  'h-7 cursor-pointer rounded-[6px] px-2.5 font-mono text-xs transition-[background-color,color] duration-[140ms]',
                  unit === u ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text',
                )}
              >
                {u}
              </button>
            ))}
          </div>
          <Button type='submit' disabled={loading || !height.trim()}>
            {loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Calculate'}
          </Button>
        </div>
      </form>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: EASE }}
          className='flex flex-col gap-2 rounded-[16px] border border-border-strong bg-surface p-6'
        >
          <span className='text-xs text-text-muted'>Reported height</span>
          <span className='font-serif text-[44px] font-normal leading-none text-text tabular-nums'>
            {result.value}
          </span>
          <p className='pt-1 text-sm text-text-secondary'>{result.note}</p>
        </motion.div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Calculator
// ---------------------------------------------------------------------------

const KEYPAD_ROWS: Array<
  Array<{
    label: string;
    value: string;
    kind: 'num' | 'op' | 'action' | 'equals';
    ariaLabel?: string;
  }>
> = [
  [
    { label: 'C', value: 'clear', kind: 'action', ariaLabel: 'Clear' },
    { label: '(', value: '(', kind: 'op' },
    { label: ')', value: ')', kind: 'op' },
    { label: '%', value: ' % ', kind: 'op', ariaLabel: 'Modulo' },
  ],
  [
    { label: '7', value: '7', kind: 'num' },
    { label: '8', value: '8', kind: 'num' },
    { label: '9', value: '9', kind: 'num' },
    { label: '÷', value: ' / ', kind: 'op', ariaLabel: 'Divide' },
  ],
  [
    { label: '4', value: '4', kind: 'num' },
    { label: '5', value: '5', kind: 'num' },
    { label: '6', value: '6', kind: 'num' },
    { label: '×', value: ' * ', kind: 'op', ariaLabel: 'Multiply' },
  ],
  [
    { label: '1', value: '1', kind: 'num' },
    { label: '2', value: '2', kind: 'num' },
    { label: '3', value: '3', kind: 'num' },
    { label: '−', value: ' - ', kind: 'op', ariaLabel: 'Subtract' },
  ],
  [
    { label: '0', value: '0', kind: 'num' },
    { label: '.', value: '.', kind: 'num', ariaLabel: 'Decimal point' },
    { label: '^', value: ' ^ ', kind: 'op', ariaLabel: 'Exponent' },
    { label: '+', value: ' + ', kind: 'op', ariaLabel: 'Add' },
  ],
  [
    { label: '⌫', value: 'back', kind: 'action', ariaLabel: 'Backspace' },
    { label: '=', value: 'equals', kind: 'equals', ariaLabel: 'Solve' },
  ],
];

interface ComputeInvoice {
  complexity: 'Trivial' | 'Moderate' | 'Advanced' | 'Frontier';
  inputTokens: number;
  reasoningTokens: number;
  outputTokens: number;
  totalTokens: number;
  fee: number;
  feeLabel: string;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function buildComputeInvoice(expr: string, formattedResult: string): ComputeInvoice {
  const clean = expr.replace(/\s+/g, '');
  const ops = (clean.match(/[+\-*/%^×÷−]/g) ?? []).length;
  const exponents = (clean.match(/\^/g) ?? []).length;
  const digits = (clean.match(/[0-9]/g) ?? []).length;

  let depth = 0;
  let maxDepth = 0;
  for (const ch of clean) {
    if (ch === '(') {
      depth += 1;
      maxDepth = Math.max(maxDepth, depth);
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
    }
  }

  const score = ops * 2 + maxDepth * 4 + exponents * 7 + Math.ceil(digits / 3);
  const complexity: ComputeInvoice['complexity'] =
    score <= 3 ? 'Trivial' : score <= 8 ? 'Moderate' : score <= 14 ? 'Advanced' : 'Frontier';

  const inputTokens = Math.max(4, clean.length * 3 + ops * 2);
  const reasoningTokens =
    complexity === 'Trivial'
      ? 180 + digits * 16
      : complexity === 'Moderate'
        ? 940 + ops * 210 + maxDepth * 340
        : complexity === 'Advanced'
          ? 2840 + ops * 420 + maxDepth * 780 + exponents * 1200
          : 7400 + ops * 880 + maxDepth * 1500 + exponents * 2800;
  const outputTokens = Math.max(6, formattedResult.length * 4 + 4);
  const totalTokens = inputTokens + reasoningTokens + outputTokens;

  const rawFee =
    0.18 +
    ops * 0.65 +
    maxDepth * 1.9 +
    exponents * 18.5 +
    (digits > 4 ? (digits - 4) * 0.85 : 0) +
    (totalTokens / 1000) * 0.72;
  const fee = Number(rawFee.toFixed(2));

  return {
    complexity,
    inputTokens,
    reasoningTokens,
    outputTokens,
    totalTokens,
    fee,
    feeLabel: formatUsd(fee),
  };
}

const CALC_STAGES = [
  {
    label: 'Tokenizing arithmetic expression…',
    log: 'lexer.tokenize() -> AST buffer allocated',
  },
  {
    label: 'Constructing abstract syntax forest…',
    log: 'shunting_yard.reduce() -> precedence matrix locked',
  },
  {
    label: 'Allocating 16 H100 nodes for operator precedence…',
    log: 'cluster.dispatch(nodes=16, precision=fp64)',
  },
  {
    label: 'Running recursive Laplace sanity checks…',
    log: 'integral(∇²f) -> residual 0.00000014 [converging]',
  },
  {
    label: 'Cross-verifying against Peano axioms…',
    log: 'assert(S(n) = n + 1) -> consensus 16/16 nodes',
  },
  {
    label: 'Finalizing numeric manifold…',
    log: 'formatter.seal() -> preparing result payload',
  },
];

function CalculatorTool({
  isPlus,
  onSelectPlan,
}: {
  isPlus: boolean;
  onSelectPlan: (planId: PlusPlanId) => void;
}) {
  const [expr, setExpr] = React.useState('(42 * 3) + 18');
  const [loading, setLoading] = React.useState(false);
  const [calcStage, setCalcStage] = React.useState(0);
  const [calcElapsedMs, setCalcElapsedMs] = React.useState(0);
  const [burntTokens, setBurntTokens] = React.useState(0);
  const [billing, setBilling] = React.useState(false);
  const [activatingTier, setActivatingTier] = React.useState<string | null>(null);
  const [calcResult, setCalcResult] = React.useState<CalcResult | null>(null);
  const [invoice, setInvoice] = React.useState<ComputeInvoice | null>(null);
  const [unlocked, setUnlocked] = React.useState(false);
  const [lastBilled, setLastBilled] = React.useState<string | null>(null);
  const [sessionSpend, setSessionSpend] = React.useState(0);
  const [confetti, setConfetti] = React.useState(false);
  const tickRef = React.useRef<number | null>(null);
  const exprInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setSessionSpend(loadComputeSpend());
  }, []);

  React.useEffect(() => () => {
    if (tickRef.current) window.clearInterval(tickRef.current);
  }, []);

  const livePreview = React.useMemo(() => {
    if (!expr.trim()) return null;
    const preview = buildComputeInvoice(expr, '0');
    return preview;
  }, [expr]);

  const solveExpression = React.useCallback(async () => {
    if (loading || billing || activatingTier || !expr.trim()) return;
    setLoading(true);
    setUnlocked(false);
    setLastBilled(null);
    setCalcResult(null);
    setInvoice(null);
    setCalcStage(0);
    setCalcElapsedMs(0);
    setBurntTokens(0);

    const started = performance.now();
    const totalMs = 4800;
    const perStage = totalMs / CALC_STAGES.length;
    const evaluated = evaluateExpression(expr);
    const previewInvoice = evaluated.ok
      ? buildComputeInvoice(expr, evaluated.formatted)
      : null;
    const targetTokens = previewInvoice?.totalTokens ?? 1840;

    if (tickRef.current) window.clearInterval(tickRef.current);
    tickRef.current = window.setInterval(() => {
      const elapsed = performance.now() - started;
      const pct = Math.min(1, elapsed / totalMs);
      setCalcElapsedMs(elapsed);
      setCalcStage(Math.min(CALC_STAGES.length - 1, Math.floor(elapsed / perStage)));
      setBurntTokens(Math.round(targetTokens * Math.pow(pct, 0.85)));
    }, 80);

    await new Promise((r) => window.setTimeout(r, totalMs));
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }

    setCalcElapsedMs(totalMs);
    setBurntTokens(targetTokens);
    setCalcResult(evaluated);
    if (evaluated.ok && previewInvoice) {
      setInvoice(previewInvoice);
    }
    setLoading(false);
  }, [activatingTier, billing, expr, loading]);

  const run = (e: React.FormEvent) => {
    e.preventDefault();
    solveExpression();
  };

  const handleKey = (key: (typeof KEYPAD_ROWS)[number][number]) => {
    if (loading || billing || activatingTier) return;
    if (key.value === 'clear') {
      setExpr('');
      setCalcResult(null);
      setInvoice(null);
      setUnlocked(false);
      setLastBilled(null);
      return;
    }
    if (key.value === 'back') {
      setExpr((prev) => prev.replace(/\s+$/, '').slice(0, -1).replace(/\s+$/, ''));
      return;
    }
    if (key.value === 'equals') {
      solveExpression();
      return;
    }
    setExpr((prev) => `${prev}${key.value}`);
    exprInputRef.current?.focus();
  };

  const unlockWithPlan = async (plan: PlusPlanSpec) => {
    if (activatingTier || plan.developerOnly) return;
    setActivatingTier(plan.id);
    await new Promise((r) => window.setTimeout(r, 950));
    setActivatingTier(null);
    onSelectPlan(plan.id);
    setUnlocked(true);
    setLastBilled(`Activated CatGPT Plus · ${plan.label} (${plan.priceLabel})`);
    setConfetti(true);
    window.setTimeout(() => setConfetti(false), 2600);
  };

  const authorizeInvoice = async () => {
    if (!invoice || billing) return;
    setBilling(true);
    await new Promise((r) => window.setTimeout(r, 850));
    setBilling(false);
    setSessionSpend((prev) => {
      const next = Number((prev + invoice.fee).toFixed(2));
      saveComputeSpend(next);
      return next;
    });
    setLastBilled(invoice.feeLabel);
    setUnlocked(true);
    setConfetti(true);
    window.setTimeout(() => setConfetti(false), 2600);
  };

  return (
    <div className='flex flex-col gap-6'>
      <ConfettiBurst active={confetti} />

      <div className='flex items-start justify-between gap-4'>
        <div className='flex flex-col gap-1.5'>
          <div className='inline-flex items-center gap-2 text-text-muted'>
            <Calculator className='size-4' strokeWidth={1.5} />
            <span className='text-xs font-medium'>GPT</span>
          </div>
          <h2 className='font-serif text-[30px] font-normal tracking-[-0.02em] text-text'>
            Calculator
          </h2>
          <p className='text-sm text-text-secondary'>
            Evaluate arithmetic expressions with high-precision operator precedence.
          </p>
        </div>

        {isPlus && (
          <div className='flex shrink-0 items-center gap-2 rounded-[10px] border border-border bg-surface px-3 py-2 text-right'>
            <div>
              <div className='text-[10.5px] font-medium text-text-muted'>Compute spend</div>
              <div className='font-mono text-sm font-medium text-text tabular-nums'>
                {formatUsd(sessionSpend)}
              </div>
            </div>
            {sessionSpend > 0 && (
              <button
                type='button'
                aria-label='Reset compute spend'
                title='Reset compute spend'
                onClick={() => {
                  setSessionSpend(0);
                  saveComputeSpend(0);
                }}
                className='inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-text-muted transition-colors hover:bg-surface-raised hover:text-text'
              >
                <RotateCcw className='size-3.5' strokeWidth={1.5} />
              </button>
            )}
          </div>
        )}
      </div>

      <form onSubmit={run} className='flex flex-col gap-4 rounded-[16px] border border-border bg-surface p-5'>
        <div className='flex flex-col gap-2'>
          <div className='flex items-center justify-between gap-2'>
            <label htmlFor='calc-input' className='text-xs font-medium text-text-secondary'>
              Expression
            </label>
            {livePreview && (
              <div className='inline-flex items-center gap-1.5'>
                <Badge
                  variant={
                    livePreview.complexity === 'Frontier'
                      ? 'destructive'
                      : livePreview.complexity === 'Advanced'
                        ? 'warning'
                        : livePreview.complexity === 'Moderate'
                          ? 'accent'
                          : 'default'
                  }
                >
                  {livePreview.complexity}
                </Badge>
                <span className='font-mono text-[10.5px] text-text-muted tabular-nums'>
                  ~{(livePreview.totalTokens / 1000).toFixed(1)}K tok
                </span>
              </div>
            )}
          </div>
          <div className='flex gap-2'>
            <Input
              ref={exprInputRef}
              id='calc-input'
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder='2 + 2 * 4'
              className='h-11 font-mono text-base tabular-nums'
            />
            <Button type='submit' size='lg' disabled={loading || !expr.trim()}>
              {loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Solve'}
            </Button>
          </div>
        </div>

        {/* Keypad grid */}
        <div className='grid grid-cols-4 gap-2 border-t border-border pt-4'>
          {KEYPAD_ROWS.flat().map((key) => (
            <button
              key={key.label}
              type='button'
              disabled={loading}
              aria-label={key.ariaLabel ?? key.label}
              onClick={() => handleKey(key)}
              className={cn(
                'flex h-11 cursor-pointer items-center justify-center rounded-[10px] border font-mono text-sm font-medium tabular-nums select-none',
                'transition-[background-color,border-color,color,transform] duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                'active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                key.value === 'back' && 'col-span-1',
                key.value === 'equals' && 'col-span-3',
                key.kind === 'num' &&
                  'border-border bg-background/70 text-text hover:border-border-strong hover:bg-surface-raised',
                key.kind === 'op' &&
                  'border-border bg-surface-raised text-text hover:border-border-strong hover:bg-border',
                key.kind === 'action' &&
                  'border-border bg-surface-raised/60 text-text-secondary hover:border-border-strong hover:text-text',
                key.kind === 'equals' &&
                  'btn-primary-highlight border-transparent bg-primary text-primary-foreground hover:bg-primary-hover',
              )}
            >
              {key.value === 'back' ? (
                <Delete className='size-4' strokeWidth={1.5} />
              ) : (
                key.label
              )}
            </button>
          ))}
        </div>
      </form>

      {calcResult && !calcResult.ok && (
        <div className='rounded-[12px] border border-border bg-error-bg px-4 py-3 text-xs text-destructive'>
          {calcResult.error}
        </div>
      )}

      <AnimatePresence mode='wait'>
        {loading && (
          <motion.div
            key='calculating'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EASE }}
            className='flex flex-col gap-4 rounded-[16px] border border-border-strong bg-surface p-5'
          >
            <div className='flex items-center justify-between gap-4'>
              <div className='flex min-w-0 items-center gap-2 text-sm font-medium text-text'>
                <Loader2 className='size-4 shrink-0 animate-spin text-accent-brand-ink' strokeWidth={1.6} />
                <span className='truncate'>{CALC_STAGES[calcStage].label}</span>
              </div>
              <span className='shrink-0 font-mono text-xs text-text-muted tabular-nums'>
                {(calcElapsedMs / 1000).toFixed(1)}s
              </span>
            </div>

            <Progress value={Math.min(100, (calcElapsedMs / 4800) * 100)} />

            <div className='flex flex-col gap-1.5 rounded-[10px] border border-border bg-background/70 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed'>
              {CALC_STAGES.slice(0, calcStage + 1).map((st, idx) => (
                <div
                  key={st.log}
                  className={cn(
                    'flex items-center gap-2 truncate',
                    idx === calcStage ? 'text-text' : 'text-text-muted',
                  )}
                >
                  <span className='text-accent-brand-ink'>
                    {idx === calcStage ? '›' : '✓'}
                  </span>
                  <span className='truncate'>{st.log}</span>
                </div>
              ))}
            </div>

            <div className='flex items-center justify-between text-[11.5px] text-text-muted'>
              <span>Active cluster: 16 × H100 (fp64)</span>
              <span className='font-mono tabular-nums'>
                {burntTokens.toLocaleString()} tokens burnt
              </span>
            </div>
          </motion.div>
        )}

        {!loading && calcResult?.ok && !unlocked && isPlus && invoice && (
          <motion.div
            key='invoice'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE }}
            className='flex flex-col gap-4 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='flex items-start justify-between gap-4'>
              <div className='flex flex-col gap-1'>
                <div className='inline-flex items-center gap-2'>
                  <span className='inline-flex items-center gap-1.5 text-xs font-medium text-text'>
                    <Receipt className='size-3.5 text-accent-brand-ink' strokeWidth={1.6} />
                    <span>Compute invoice</span>
                  </span>
                  <Badge variant='accent'>{invoice.complexity}</Badge>
                </div>
                <p className='text-xs text-text-secondary'>
                  Your subscription covers access. Arithmetic compute is metered per calculation.
                </p>
              </div>
              <span className='select-none font-serif text-3xl text-text blur-[6px] tabular-nums'>
                {calcResult.formatted}
              </span>
            </div>

            <div className='flex flex-col divide-y divide-border rounded-[12px] border border-border bg-background/60 px-4 py-1 text-xs'>
              <div className='flex items-center justify-between py-2.5 text-text-secondary'>
                <span>Input tokens</span>
                <span className='font-mono tabular-nums'>{invoice.inputTokens.toLocaleString()} tok</span>
              </div>
              <div className='flex items-center justify-between py-2.5 text-text-secondary'>
                <span>Reasoning tokens</span>
                <span className='font-mono tabular-nums'>{invoice.reasoningTokens.toLocaleString()} tok</span>
              </div>
              <div className='flex items-center justify-between py-2.5 text-text-secondary'>
                <span>Output tokens</span>
                <span className='font-mono tabular-nums'>{invoice.outputTokens.toLocaleString()} tok</span>
              </div>
              <div className='flex items-center justify-between py-2.5 text-text-muted'>
                <span>Total burnt</span>
                <span className='font-mono tabular-nums'>{invoice.totalTokens.toLocaleString()} tok</span>
              </div>
              <div className='flex items-center justify-between py-3'>
                <span className='font-medium text-text'>Amount due</span>
                <span className='font-mono text-base font-medium text-text tabular-nums'>
                  {invoice.feeLabel}
                </span>
              </div>
            </div>

            <div className='flex flex-wrap items-center justify-between gap-3'>
              <span className='inline-flex items-center gap-1.5 text-xs text-text-muted'>
                <CreditCard className='size-3.5' strokeWidth={1.5} />
                <span>Card ending in 4242</span>
              </span>
              <Button onClick={authorizeInvoice} disabled={billing}>
                {billing ? (
                  <>
                    <Loader2 className='size-4 animate-spin' strokeWidth={1.6} />
                    <span>Charging card ending in 4242…</span>
                  </>
                ) : (
                  <span>Authorize {invoice.feeLabel} &amp; reveal</span>
                )}
              </Button>
            </div>
          </motion.div>
        )}

        {calcResult?.ok && !unlocked && !isPlus && (
          <motion.div
            key='locked'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE }}
            className='flex flex-col gap-5 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='flex items-start justify-between gap-4'>
              <div className='flex flex-col gap-1'>
                <div className='inline-flex items-center gap-1.5 text-xs font-medium text-warning'>
                  <Lock className='size-3.5' strokeWidth={1.6} />
                  <span>Solution ready</span>
                </div>
                <p className='text-sm text-text-secondary'>
                  Upgrade to CatGPT Plus to reveal the computed result.
                </p>
              </div>
              <span className='select-none font-serif text-3xl text-text blur-[6px] tabular-nums'>
                {calcResult.formatted}
              </span>
            </div>

            <div className='grid gap-3 sm:grid-cols-2'>
              {PLUS_PLANS.map((plan) => {
                const isActivating = activatingTier === plan.id;
                const isLocked = Boolean(plan.developerOnly);
                return (
                  <button
                    key={plan.id}
                    type='button'
                    disabled={Boolean(activatingTier) || isLocked}
                    onClick={() => unlockWithPlan(plan)}
                    className={cn(
                      'flex flex-col items-start gap-1.5 rounded-[12px] border p-4 text-left transition-[background-color,border-color,transform] duration-[150ms]',
                      isLocked
                        ? 'cursor-not-allowed border-border bg-surface-raised/50 opacity-75'
                        : 'cursor-pointer active:scale-[0.98] hover:bg-surface-raised',
                      !isLocked && plan.id === 'monthly'
                        ? 'border-accent-brand bg-accent-brand-soft/40'
                        : 'border-border bg-background/50',
                      activatingTier && !isActivating && 'opacity-50',
                    )}
                  >
                    <div className='flex w-full items-center justify-between gap-2'>
                      <span className='inline-flex items-center gap-1.5 text-sm font-medium text-text'>
                        {isLocked && <Lock className='size-3.5 text-text-muted' strokeWidth={1.5} />}
                        <span>Plus · {plan.label}</span>
                      </span>
                      {isActivating ? (
                        <Loader2 className='size-3.5 animate-spin text-accent-brand-ink' strokeWidth={1.6} />
                      ) : plan.badge ? (
                        <Badge variant={isLocked ? 'default' : 'accent'}>{plan.badge}</Badge>
                      ) : null}
                    </div>
                    <span className='font-mono text-base font-medium text-text tabular-nums'>
                      {plan.price}
                      <span className='text-[11px] font-normal text-text-muted'>{plan.cadence}</span>
                    </span>
                    <span className='text-xs text-text-muted'>
                      {isActivating ? `Activating ${plan.label}…` : plan.note}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {calcResult?.ok && unlocked && (
          <motion.div
            key='unlocked'
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-2 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='inline-flex items-center gap-1.5 text-xs font-medium text-success'>
              <Check className='size-3.5' strokeWidth={1.75} />
              <span>
                {lastBilled
                  ? lastBilled.startsWith('Activated ')
                    ? lastBilled
                    : `Billed ${lastBilled} to card •••• 4242`
                  : 'Solution unlocked'}
              </span>
            </div>
            <div className='font-mono text-xs text-text-muted'>{expr} =</div>
            <div className='font-serif text-[52px] font-normal leading-none tracking-[-0.02em] text-text tabular-nums'>
              {calcResult.formatted}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function GptToolView({
  view,
  isPlus,
  onOpenPaywall,
  onSelectPlan,
}: {
  view: Exclude<ActiveView, 'chat' | 'image-studio'>;
  isPlus: boolean;
  onOpenPaywall: () => void;
  onSelectPlan: (planId: PlusPlanId) => void;
}) {
  return (
    <div className='cat-scroll flex-1 overflow-y-auto px-4 pb-12 pt-6 sm:px-8'>
      <div className='mx-auto w-full max-w-[680px]'>
        {view === 'gpt-year' && <NextYearPredictor isPlus={isPlus} onOpenPaywall={onOpenPaywall} />}
        {view === 'gpt-height' && <HeightCounter />}
        {view === 'gpt-calculator' && <CalculatorTool isPlus={isPlus} onSelectPlan={onSelectPlan} />}
        {view === 'gpt-coin' && <CoinFlipOracle />}
        {view === 'gpt-awake' && <AwakeDetector />}
        {view === 'gpt-password' && <PasswordStrengthAnalyzer />}
        {view === 'gpt-friday' && <IsItFridayEngine isPlus={isPlus} onOpenPaywall={onOpenPaywall} />}
        {view === 'gpt-battery' && <BatteryEstimator />}
        {view === 'gpt-meeting' && <MeetingSummarizer />}
        {view === 'gpt-speed' && <InternetSpeedTest />}
        {view === 'gpt-color' && <ColorPickerAI isPlus={isPlus} onOpenPaywall={onOpenPaywall} />}
        {view === 'gpt-age' && <AgeVerifier />}
        {view === 'gpt-document' && <DocumentAnalyzer />}
      </div>
    </div>
  );
}
