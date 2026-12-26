import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BatteryCharging,
  Cake,
  CalendarCheck,
  Coins,
  Eye,
  FileSearch,
  FileText,
  Gauge,
  Loader2,
  Lock,
  Palette,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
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
import { Badge, Input, Progress, Textarea } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

function ToolHeader({
  icon: Icon,
  label = 'GPT',
  title,
  description,
}: {
  icon: typeof Coins;
  label?: string;
  title: string;
  description: string;
}) {
  return (
    <div className='flex flex-col gap-1.5'>
      <div className='inline-flex items-center gap-2 text-text-muted'>
        <Icon className='size-4' strokeWidth={1.5} />
        <span className='text-xs font-medium'>{label}</span>
      </div>
      <h2 className='font-serif text-[30px] font-normal tracking-[-0.02em] text-text'>
        {title}
      </h2>
      <p className='text-sm text-text-secondary'>{description}</p>
    </div>
  );
}

function useStagedProgress(stages: string[], stageMs = 1100) {
  const [loading, setLoading] = React.useState(false);
  const [stageIndex, setStageIndex] = React.useState(0);
  const mountedRef = React.useRef(true);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const run = React.useCallback(async () => {
    setLoading(true);
    setStageIndex(0);
    for (let i = 0; i < stages.length; i++) {
      if (!mountedRef.current) return false;
      setStageIndex(i);
      await new Promise((r) => window.setTimeout(r, stageMs));
    }
    if (!mountedRef.current) return false;
    setLoading(false);
    return true;
  }, [stages.length, stageMs]);

  return {
    loading,
    stageIndex,
    stageLabel: stages[stageIndex] ?? stages[stages.length - 1],
    progress: ((stageIndex + 1) / stages.length) * 100,
    run,
  };
}

function StageCard({ label, progress }: { label: string; progress: number }) {
  return (
    <motion.div
      key='loading'
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE }}
      className='flex flex-col gap-3 rounded-[14px] border border-border bg-surface p-5'
    >
      <div className='flex items-center gap-2 text-sm font-medium text-text'>
        <Loader2 className='size-4 animate-spin text-accent-brand-ink' strokeWidth={1.6} />
        <span>{label}</span>
      </div>
      <Progress value={progress} />
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// 1. Coin Flip Oracle
// ---------------------------------------------------------------------------

export function CoinFlipOracle() {
  const [decision, setDecision] = React.useState('');
  const [result, setResult] = React.useState<'Heads' | 'Tails' | null>(null);
  const stages = [
    'Evaluating 47 downstream risk factors…',
    'Modeling game-theoretic payoff matrices…',
    'Cross-referencing historical regret curves…',
    'Collapsing probability wave…',
  ];
  const sim = useStagedProgress(stages, 1050);

  const flip = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (sim.loading) return;
    setResult(null);
    const done = await sim.run();
    if (done) setResult(Math.random() < 0.5 ? 'Heads' : 'Tails');
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={Coins}
        title='Coin flip oracle'
        description='Describe a difficult decision for multi-variable probabilistic guidance.'
      />

      <form onSubmit={flip} className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <label htmlFor='coin-input' className='text-xs font-medium text-text-secondary'>
          Decision context
        </label>
        <Textarea
          id='coin-input'
          value={decision}
          onChange={(e) => setDecision(e.target.value)}
          placeholder='Should I accept the job offer or move to another city?'
        />
        <div className='flex justify-end pt-1'>
          <Button type='submit' disabled={sim.loading}>
            {sim.loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Analyze decision'}
          </Button>
        </div>
      </form>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {result && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex items-end justify-between gap-4 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='flex flex-col gap-1'>
              <span className='text-xs text-text-muted'>Recommendation</span>
              <span className='font-serif text-[52px] font-normal leading-none tracking-[-0.02em] text-text'>
                {result}.
              </span>
              <span className='pt-1 text-xs text-text-muted'>
                Confidence calibrated over 10,000 Monte Carlo tosses.
              </span>
            </div>
            <Button variant='outline' size='sm' onClick={() => flip()}>
              <RefreshCw className='size-3.5' strokeWidth={1.5} />
              <span>Re-run</span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. Are You Awake Detector
// ---------------------------------------------------------------------------

export function AwakeDetector() {
  const [text, setText] = React.useState('');
  const [verdict, setVerdict] = React.useState<{ title: string; detail: string; note: string } | null>(null);
  const stages = [
    'Sampling keystroke cadence…',
    'Evaluating linguistic coherence…',
    'Checking circadian baseline…',
    'Confirming wakefulness state…',
  ];
  const sim = useStagedProgress(stages, 950);

  const check = async (withoutTyping = false) => {
    if (sim.loading) return;
    setVerdict(null);
    const done = await sim.run();
    if (!done) return;
    if (withoutTyping) {
      setVerdict({
        title: 'Inconclusive.',
        detail: '50.0% confidence',
        note: 'No keystrokes detected. You may be blinking slowly or dreaming of spreadsheets.',
      });
    } else {
      setVerdict({
        title: 'Yes.',
        detail: '99.94% confidence',
        note: 'Biometric typing evidence strongly indicates you are currently conscious.',
      });
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={Eye}
        title='Are you awake detector'
        description='Verify current alertness using keystroke cadence and prompt analysis.'
      />

      <div className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <label htmlFor='awake-input' className='text-xs font-medium text-text-secondary'>
          Type any sentence to confirm consciousness
        </label>
        <Input
          id='awake-input'
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='I am completely alert right now'
        />
        <div className='flex flex-wrap justify-end gap-2 pt-1'>
          <Button variant='outline' size='sm' disabled={sim.loading} onClick={() => check(true)}>
            Test without typing
          </Button>
          <Button size='sm' disabled={sim.loading || !text.trim()} onClick={() => check(false)}>
            Run scan
          </Button>
        </div>
      </div>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {verdict && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-1.5 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='flex items-center justify-between'>
              <span className='text-xs text-text-muted'>Alertness verdict</span>
              <Badge variant='accent'>{verdict.detail}</Badge>
            </div>
            <span className='font-serif text-[48px] font-normal leading-none tracking-[-0.02em] text-text'>
              {verdict.title}
            </span>
            <p className='pt-1 text-sm text-text-secondary'>{verdict.note}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Password Strength Analyzer
// ---------------------------------------------------------------------------

const SUGGESTED_PASSWORDS = ['password123', 'meow2026', '12345678', 'qwerty_purr', 'admin'];

export function PasswordStrengthAnalyzer() {
  const [pw, setPw] = React.useState('');
  const [result, setResult] = React.useState<{ suggestion: string; length: number } | null>(null);
  const stages = [
    'Hashing candidate with zero-knowledge salt…',
    'Correlating against global breach corpus…',
    'Running entropy distribution audit…',
  ];
  const sim = useStagedProgress(stages, 950);

  const analyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw || sim.loading) return;
    setResult(null);
    const done = await sim.run();
    if (done) {
      setResult({
        suggestion: SUGGESTED_PASSWORDS[Math.floor(Math.random() * SUGGESTED_PASSWORDS.length)],
        length: pw.length,
      });
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={ShieldAlert}
        title='Password strength'
        description='Audit password resilience against modern brute-force and breach datasets.'
      />

      <form onSubmit={analyze} className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <label htmlFor='pw-input' className='text-xs font-medium text-text-secondary'>
          Password to evaluate
        </label>
        <div className='flex gap-2'>
          <Input
            id='pw-input'
            type='password'
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder='Enter any password'
            className='font-mono'
          />
          <Button type='submit' disabled={sim.loading || !pw}>
            {sim.loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Audit'}
          </Button>
        </div>
        <p className='text-xs text-text-muted'>Evaluated locally inside this browser session.</p>
      </form>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {result && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-3 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='flex items-center justify-between'>
              <span className='text-xs text-text-muted'>Security grade</span>
              <Badge variant='destructive'>Vulnerable</Badge>
            </div>
            <p className='text-sm text-text'>
              At <span className='font-mono tabular-nums'>{result.length}</span> characters, this password is far too predictable.
            </p>
            <div className='rounded-[10px] border border-border bg-background/70 px-3.5 py-2.5 text-xs'>
              <span className='text-text-muted'>Recommended stronger replacement: </span>
              <span className='font-mono font-medium text-text'>{result.suggestion}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Is It Friday Engine
// ---------------------------------------------------------------------------

export function IsItFridayEngine({
  isPlus,
  onOpenPaywall,
}: {
  isPlus: boolean;
  onOpenPaywall: () => void;
}) {
  const [verdict, setVerdict] = React.useState<{ isFriday: boolean; dayName: string } | null>(null);
  const [nextDay, setNextDay] = React.useState<string | null>(null);
  const [showGate, setShowGate] = React.useState(false);

  const stages = [
    'Syncing with NIST atomic clocks…',
    'Resolving local timezone offsets…',
    'Determining weekday index…',
  ];
  const sim = useStagedProgress(stages, 950);

  const check = async () => {
    if (sim.loading) return;
    setVerdict(null);
    setNextDay(null);
    const done = await sim.run();
    if (!done) return;
    const now = new Date();
    const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(now);
    setVerdict({ isFriday: now.getDay() === 5, dayName });
  };

  const revealTomorrow = () => {
    if (!isPlus) {
      setShowGate(true);
      return;
    }
    const tomorrow = new Date(Date.now() + 86_400_000);
    setNextDay(new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(tomorrow));
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={CalendarCheck}
        title='Is it Friday engine'
        description='Determine current Friday status with atomic-clock precision.'
      />

      <div className='flex items-center justify-between gap-4 rounded-[16px] border border-border bg-surface p-5'>
        <div className='flex flex-col gap-0.5'>
          <span className='text-sm font-medium text-text'>Run weekday verification</span>
          <span className='text-xs text-text-muted'>
            Timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'}
          </span>
        </div>
        <Button onClick={check} disabled={sim.loading}>
          {sim.loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Check now'}
        </Button>
      </div>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {verdict && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-4 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='flex flex-col gap-1'>
              <span className='text-xs text-text-muted'>Verdict</span>
              <span className='font-serif text-[52px] font-normal leading-none tracking-[-0.02em] text-text'>
                {verdict.isFriday ? 'Yes.' : 'No.'}
              </span>
              <span className='pt-1 text-xs text-text-secondary'>
                Current verified day: {verdict.dayName}.
              </span>
            </div>

            <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4'>
              {nextDay ? (
                <span className='text-sm text-text'>
                  Tomorrow is <span className='font-medium'>{nextDay}</span>.
                </span>
              ) : (
                <>
                  <span className='text-xs text-text-muted'>Need to know what day comes next?</span>
                  <Button variant='outline' size='sm' onClick={revealTomorrow}>
                    {!isPlus && <Lock className='size-3.5' strokeWidth={1.5} />}
                    <span>Reveal tomorrow</span>
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={showGate} onOpenChange={setShowGate}>
        <DialogContent className='max-w-md' onClose={() => setShowGate(false)}>
          <DialogHeader>
            <DialogTitle>Tomorrow requires Plus</DialogTitle>
            <DialogDescription>
              Seven-day sequence reasoning is reserved for higher-tier models.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className='text-sm leading-relaxed text-text-secondary'>
            Standard accounts can only observe today. Upgrade to CatGPT Plus to unlock advanced
            calendar transitions and find out what immediately follows {verdict?.dayName ?? 'today'}.
          </DialogBody>
          <DialogFooter>
            <Button variant='outline' size='sm' onClick={() => setShowGate(false)}>
              Remain in today
            </Button>
            <Button
              size='sm'
              onClick={() => {
                setShowGate(false);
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
// 5. Battery Estimator
// ---------------------------------------------------------------------------

export function BatteryEstimator() {
  const [manualPct, setManualPct] = React.useState('73');
  const [hasApi, setHasApi] = React.useState(false);
  const [result, setResult] = React.useState<{ pct: number; charging?: boolean } | null>(null);
  const stages = [
    'Sampling lithium-ion voltage curve…',
    'Modeling background tab dissipation…',
    'Converging on remaining percentage…',
  ];
  const sim = useStagedProgress(stages, 950);

  React.useEffect(() => {
    setHasApi(typeof navigator !== 'undefined' && 'getBattery' in navigator);
  }, []);

  const estimate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (sim.loading) return;
    setResult(null);

    let level: number | null = null;
    let charging: boolean | undefined;

    if (hasApi) {
      try {
        const nav = navigator as unknown as {
          getBattery: () => Promise<{ level: number; charging: boolean }>;
        };
        const bat = await nav.getBattery();
        level = Math.round(bat.level * 100);
        charging = bat.charging;
      } catch {
        level = null;
      }
    }

    const done = await sim.run();
    if (!done) return;

    const fallback = Math.max(0, Math.min(100, Math.round(Number(manualPct) || 73)));
    setResult({ pct: level ?? fallback, charging });
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={BatteryCharging}
        title='Battery estimator'
        description='Compute remaining charge with high-precision telemetry modeling.'
      />

      <form onSubmit={estimate} className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        {!hasApi && (
          <div className='flex flex-col gap-1.5'>
            <label htmlFor='bat-input' className='text-xs font-medium text-text-secondary'>
              Current battery percentage
            </label>
            <Input
              id='bat-input'
              inputMode='numeric'
              value={manualPct}
              onChange={(e) => setManualPct(e.target.value)}
              placeholder='73'
              className='font-mono tabular-nums'
            />
          </div>
        )}
        <div className='flex items-center justify-between gap-4'>
          <span className='text-xs text-text-muted'>
            {hasApi ? 'Direct hardware telemetry available.' : 'Manual input fallback active.'}
          </span>
          <Button type='submit' disabled={sim.loading}>
            {sim.loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Estimate'}
          </Button>
        </div>
      </form>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {result && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-2 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <span className='text-xs text-text-muted'>Estimated battery remaining</span>
            <span className='font-serif text-[52px] font-normal leading-none tracking-[-0.02em] text-text tabular-nums'>
              {result.pct}%
            </span>
            <p className='text-xs text-text-secondary'>
              {result.charging
                ? 'Currently charging — percentage may increase.'
                : `Approximately ${result.pct}% remaining.`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. Meeting Summarizer (Uncategorized)
// ---------------------------------------------------------------------------

export function MeetingSummarizer() {
  const [notes, setNotes] = React.useState('');
  const [summary, setSummary] = React.useState<Array<{ label: string; value: string }> | null>(null);
  const stages = [
    'Identifying speakers and topics…',
    'Extracting action items and owners…',
    'Scoring unresolved risks…',
    'Formatting executive brief…',
  ];
  const sim = useStagedProgress(stages, 950);

  const summarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() || sim.loading) return;
    setSummary(null);
    const done = await sim.run();
    if (!done) return;
    const words = notes.trim().split(/\s+/).length;
    setSummary([
      { label: 'Key takeaway', value: 'This could have been a nap.' },
      { label: 'Action item', value: 'Circle back later.' },
      { label: 'Decision reached', value: 'None.' },
      { label: 'Compression ratio', value: `${words} words reduced to 10.` },
    ]);
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={FileText}
        label='Tool'
        title='Meeting summarizer'
        description='Distill raw meeting transcripts into structured decisions and action items.'
      />

      <form onSubmit={summarize} className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <label htmlFor='meeting-input' className='text-xs font-medium text-text-secondary'>
          Transcript or notes
        </label>
        <Textarea
          id='meeting-input'
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder='Paste meeting notes here…'
          className='min-h-[120px]'
        />
        <div className='flex justify-end pt-1'>
          <Button type='submit' disabled={sim.loading || !notes.trim()}>
            {sim.loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Summarize'}
          </Button>
        </div>
      </form>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {summary && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col divide-y divide-border rounded-[16px] border border-border-strong bg-surface px-6 py-2'
          >
            {summary.map((row) => (
              <div key={row.label} className='flex flex-col gap-0.5 py-3.5 sm:flex-row sm:items-center sm:justify-between'>
                <span className='text-xs font-medium text-text-muted'>{row.label}</span>
                <span className='text-sm text-text'>{row.value}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. Internet Speed Test (Uncategorized)
// ---------------------------------------------------------------------------

export function InternetSpeedTest() {
  const [testing, setTesting] = React.useState(false);
  const [pct, setPct] = React.useState(0);
  const [gaugeValue, setGaugeValue] = React.useState(0);
  const [statusLabel, setStatusLabel] = React.useState('');
  const [done, setDone] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
  }, []);

  const runTest = () => {
    if (testing) return;
    setTesting(true);
    setDone(false);
    setPct(0);
    setGaugeValue(0);
    setStatusLabel('Measuring latency & jitter…');

    const started = performance.now();
    const duration = 4500;
    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - started;
      const p = Math.min(100, (elapsed / duration) * 100);
      setPct(p);
      setGaugeValue(Math.round(35 + Math.sin(elapsed / 260) * 32 + Math.random() * 20));
      if (p > 45 && p < 78) setStatusLabel('Probing downstream bandwidth…');
      else if (p >= 78 && p < 100) setStatusLabel('Validating packet integrity…');

      if (elapsed >= duration) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setTesting(false);
        setDone(true);
        setGaugeValue(100);
        setStatusLabel('Complete');
      }
    }, 90);
  };

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (circumference * (testing ? gaugeValue : done ? 100 : 0)) / 100;

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={Gauge}
        label='Tool'
        title='Internet speed test'
        description='Benchmark connection throughput, latency, and stability.'
      />

      <div className='flex flex-col items-center gap-6 rounded-[16px] border border-border bg-surface px-6 py-10 text-center'>
        <div className='relative flex h-40 w-40 items-center justify-center'>
          <svg className='h-40 w-40 -rotate-90' viewBox='0 0 140 140'>
            <circle
              cx='70'
              cy='70'
              r={radius}
              fill='none'
              stroke='var(--surface-raised)'
              strokeWidth='8'
            />
            <circle
              cx='70'
              cy='70'
              r={radius}
              fill='none'
              stroke='var(--accent-brand)'
              strokeWidth='8'
              strokeLinecap='round'
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 140ms ease' }}
            />
          </svg>
          <div className='absolute flex flex-col items-center'>
            {done ? (
              <span className='font-serif text-xl text-text'>Connected</span>
            ) : testing ? (
              <span className='font-mono text-2xl font-medium text-text tabular-nums'>
                {Math.round(pct)}%
              </span>
            ) : (
              <span className='text-xs text-text-muted'>Ready</span>
            )}
          </div>
        </div>

        <div className='flex flex-col gap-1'>
          {done ? (
            <>
              <div className='font-serif text-[32px] font-normal text-text'>
                Status: Connected.
              </div>
              <p className='text-xs text-text-secondary'>
                Fast enough to load this result.
              </p>
            </>
          ) : (
            <p className='text-xs text-text-muted'>
              {testing ? statusLabel : 'Run diagnostics to inspect current throughput.'}
            </p>
          )}
        </div>

        <Button onClick={runTest} disabled={testing}>
          {testing ? (
            <>
              <Loader2 className='size-4 animate-spin' strokeWidth={1.6} />
              <span>Testing…</span>
            </>
          ) : done ? (
            'Test again'
          ) : (
            'Start test'
          )}
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 8. Color Picker AI
// ---------------------------------------------------------------------------

export function ColorPickerAI({
  isPlus,
  onOpenPaywall,
}: {
  isPlus: boolean;
  onOpenPaywall: () => void;
}) {
  const [hex, setHex] = React.useState('#c96442');
  const [verdict, setVerdict] = React.useState<string | null>(null);
  const [darker, setDarker] = React.useState<string | null>(null);
  const [showGate, setShowGate] = React.useState(false);

  const stages = [
    'Sampling spectral wavelength…',
    'Analyzing pigment history and tone…',
    'Classifying chromatic identity…',
  ];
  const sim = useStagedProgress(stages, 900);

  const analyze = async () => {
    if (sim.loading) return;
    setVerdict(null);
    setDarker(null);
    const done = await sim.run();
    if (done) setVerdict(hex);
  };

  const makeDarker = () => {
    if (!isPlus) {
      setShowGate(true);
      return;
    }
    setDarker('#000000');
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={Palette}
        title='Color picker AI'
        description='Inspect pigment characteristics, wavelength, and shade variations.'
      />

      <div className='flex flex-wrap items-center gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <input
          type='color'
          aria-label='Pick color'
          value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#c96442'}
          onChange={(e) => setHex(e.target.value)}
          className='h-10 w-14 cursor-pointer rounded-[8px] border border-border bg-transparent p-0.5'
        />
        <Input
          value={hex}
          onChange={(e) => setHex(e.target.value)}
          className='max-w-[160px] font-mono tabular-nums'
          placeholder='#c96442'
        />
        <Button onClick={analyze} disabled={sim.loading} className='ml-auto'>
          {sim.loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Analyze color'}
        </Button>
      </div>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {verdict && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-4 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <div className='flex items-center gap-4'>
              <span
                className='h-12 w-12 shrink-0 rounded-[10px] border border-border-strong'
                style={{ backgroundColor: darker ?? verdict }}
              />
              <div className='flex flex-col gap-0.5'>
                <span className='font-serif text-[26px] font-normal leading-tight text-text'>
                  That appears to be a color.
                </span>
                <span className='font-mono text-xs text-text-muted'>
                  Detected hex: {darker ?? verdict}
                </span>
              </div>
            </div>

            <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4'>
              {darker ? (
                <span className='text-xs text-text-secondary'>
                  Darker variant computed: <span className='font-mono text-text'>#000000</span>
                </span>
              ) : (
                <>
                  <span className='text-xs text-text-muted'>Generate a darker shade using Pro optics.</span>
                  <Button variant='outline' size='sm' onClick={makeDarker}>
                    {!isPlus && <Lock className='size-3.5' strokeWidth={1.5} />}
                    <span>Make it darker</span>
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={showGate} onOpenChange={setShowGate}>
        <DialogContent className='max-w-md' onClose={() => setShowGate(false)}>
          <DialogHeader>
            <DialogTitle>Luminance scaling requires Plus</DialogTitle>
            <DialogDescription>
              Darker shade synthesis exceeds free-tier color compute.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className='text-sm leading-relaxed text-text-secondary'>
            Upgrade to CatGPT Plus to unlock advanced shadow engineering and see this exact color
            at significantly reduced brightness.
          </DialogBody>
          <DialogFooter>
            <Button variant='outline' size='sm' onClick={() => setShowGate(false)}>
              Keep current brightness
            </Button>
            <Button
              size='sm'
              onClick={() => {
                setShowGate(false);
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
// 9. Age Verifier
// ---------------------------------------------------------------------------

export function AgeVerifier() {
  const [birthYear, setBirthYear] = React.useState('1999');
  const [error, setError] = React.useState('');
  const [result, setResult] = React.useState<{ age: number } | null>(null);
  const stages = [
    'Solving differential lifespan equations…',
    'Cross-checking leap-year accumulation…',
    'Verifying chronological continuity…',
  ];
  const sim = useStagedProgress(stages, 1000);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    const num = Number(birthYear.trim());
    const nowYear = new Date().getFullYear();
    if (!Number.isInteger(num) || num < 1900 || num > nowYear) {
      setError(`Enter a valid year between 1900 and ${nowYear}.`);
      return;
    }
    const done = await sim.run();
    if (done) setResult({ age: nowYear - num });
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={Cake}
        title='Age verifier'
        description='Estimate chronological maturity with high-confidence temporal modeling.'
      />

      <form onSubmit={verify} className='flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5'>
        <label htmlFor='age-input' className='text-xs font-medium text-text-secondary'>
          Birth year
        </label>
        <div className='flex gap-2'>
          <Input
            id='age-input'
            inputMode='numeric'
            value={birthYear}
            onChange={(e) => setBirthYear(e.target.value)}
            placeholder='1999'
            className='font-mono tabular-nums'
          />
          <Button type='submit' disabled={sim.loading}>
            {sim.loading ? <Loader2 className='size-4 animate-spin' strokeWidth={1.6} /> : 'Verify'}
          </Button>
        </div>
        {error && <p className='text-xs text-destructive'>{error}</p>}
      </form>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {result && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-1.5 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <span className='text-xs text-text-muted'>Chronological assessment</span>
            <span className='font-serif text-[34px] font-normal leading-tight text-text'>
              You are older than you were last year.
            </span>
            <p className='pt-1 text-xs text-text-secondary tabular-nums'>
              Estimated age: ~{result.age} years (±0.004 year accuracy).
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 10. Document Analyzer (Uncategorized)
// ---------------------------------------------------------------------------

export function DocumentAnalyzer() {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [file, setFile] = React.useState<{ name: string; sizeKb: string } | null>(null);
  const [result, setResult] = React.useState<{ name: string; sizeKb: string } | null>(null);
  const stages = [
    'Parsing document structure…',
    'Extracting tables and headings…',
    'Indexing key citations…',
    'Generating executive summary…',
  ];
  const sim = useStagedProgress(stages, 950);

  const handleFile = async (selected: File | null) => {
    if (!selected || sim.loading) return;
    const meta = {
      name: selected.name,
      sizeKb: `${Math.max(0.1, selected.size / 1024).toFixed(1)} KB`,
    };
    setFile(meta);
    setResult(null);
    const done = await sim.run();
    if (done) setResult(meta);
  };

  return (
    <div className='flex flex-col gap-6'>
      <ToolHeader
        icon={FileSearch}
        label='Tool'
        title='Document analyzer'
        description='Upload any PDF, spreadsheet, or text file for automated extraction and review.'
      />

      <input
        ref={inputRef}
        type='file'
        className='hidden'
        onChange={(e) => {
          handleFile(e.target.files?.[0] ?? null);
          e.target.value = '';
        }}
      />

      <button
        type='button'
        disabled={sim.loading}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[16px] border border-dashed border-border-strong bg-surface px-6 py-12 text-center',
          'transition-[background-color,border-color] duration-[140ms] hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-50',
        )}
      >
        <Upload className='size-5 text-text-muted' strokeWidth={1.5} />
        <span className='text-sm font-medium text-text'>
          {file ? file.name : 'Choose a file to analyze'}
        </span>
        <span className='text-xs text-text-muted'>
          {file ? file.sizeKb : 'PDF, DOCX, TXT, CSV, or any document'}
        </span>
      </button>

      <AnimatePresence mode='wait'>
        {sim.loading && <StageCard label={sim.stageLabel} progress={sim.progress} />}
        {result && !sim.loading && (
          <motion.div
            key='result'
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className='flex flex-col gap-1.5 rounded-[16px] border border-border-strong bg-surface p-6'
          >
            <span className='text-xs text-text-muted'>Executive summary</span>
            <span className='font-serif text-[32px] font-normal leading-tight text-text'>
              Confirmed: this is indeed a file.
            </span>
            <p className='pt-1 font-mono text-xs text-text-secondary tabular-nums'>
              {result.name} · {result.sizeKb}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
