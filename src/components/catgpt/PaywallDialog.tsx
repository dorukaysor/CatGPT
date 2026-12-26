import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, CreditCard, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge, Input, Progress } from '@/components/ui/primitives';
import {
  createPlusSubscription,
  formatPlanExpiry,
  PLUS_PLAN_MAP,
  PLUS_PLANS,
} from '@/lib/plans';
import type { PlusPlanId, Subscription } from '@/lib/types';
import { cn } from '@/lib/utils';

type CheckoutStep = 'plan' | 'payment' | 'processing' | 'success';

const EASE = [0.22, 1, 0.36, 1] as const;

const PROCESSING_STAGES = [
  'Connecting to MeowBank secure vault…',
  'Verifying payment credentials…',
  'Authenticating purchase with catnip index…',
  'Activating CatGPT Plus…',
];

const PLAN_BENEFITS = [
  'Priority access during peak demand',
  'Faster responses with CatGPT Turbo',
  'Extended forecasting & GPT access',
  'Higher limits for Image studio',
];

interface PaywallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscription: Subscription;
  onActivatePlan: (planId: PlusPlanId) => void;
  onCancelPlus: () => void;
}

export function PaywallDialog({
  open,
  onOpenChange,
  subscription,
  onActivatePlan,
  onCancelPlus,
}: PaywallDialogProps) {
  const [step, setStep] = React.useState<CheckoutStep>('plan');
  const [selectedPlanId, setSelectedPlanId] = React.useState<PlusPlanId>('monthly');
  const [cardName, setCardName] = React.useState('Alex Meowson');
  const [cardNumber, setCardNumber] = React.useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = React.useState('12/28');
  const [cardCvc, setCardCvc] = React.useState('424');
  const [stageIndex, setStageIndex] = React.useState(0);
  const [activatedSub, setActivatedSub] = React.useState<Subscription | null>(null);

  React.useEffect(() => {
    if (!open) {
      setStep('plan');
      setStageIndex(0);
      setActivatedSub(null);
    } else if (subscription.isPlus && subscription.planId) {
      setSelectedPlanId(subscription.planId);
    }
  }, [open, subscription.isPlus, subscription.planId]);

  const selectedPlan = PLUS_PLAN_MAP[selectedPlanId];

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPlan.developerOnly) return;
    setStep('processing');
    setStageIndex(0);

    for (let i = 0; i < PROCESSING_STAGES.length; i++) {
      setStageIndex(i);
      await new Promise((r) => window.setTimeout(r, 1200));
    }

    const nextSub = createPlusSubscription(selectedPlanId);
    setActivatedSub(nextSub);
    onActivatePlan(selectedPlanId);
    setStep('success');
  };

  return (
    <Dialog open={open} onOpenChange={(next) => step !== 'processing' && onOpenChange(next)}>
      <DialogContent
        className='max-w-lg'
        showCloseButton={step !== 'processing'}
        onClose={() => onOpenChange(false)}
      >
        <AnimatePresence mode='wait' initial={false}>
          {/* Step 1: 2-tier system (Free vs Plus — 4 plan durations) */}
          {step === 'plan' && (
            <motion.div
              key='plan'
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE }}
            >
              <DialogHeader>
                <div className='flex items-center gap-2'>
                  <DialogTitle>CatGPT Plus</DialogTitle>
                  {subscription.isPlus && <Badge variant='accent'>Active</Badge>}
                </div>
                <DialogDescription>
                  {subscription.isPlus
                    ? `Current: ${subscription.planId ? PLUS_PLAN_MAP[subscription.planId].label : 'Monthly'} · ${formatPlanExpiry(subscription)}`
                    : 'Choose a Plus billing span to unlock every feature.'}
                </DialogDescription>
              </DialogHeader>

              <DialogBody className='flex flex-col gap-5'>
                <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
                  {PLUS_PLANS.map((plan) => {
                    const selected = selectedPlanId === plan.id;
                    const isCurrent = subscription.isPlus && subscription.planId === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type='button'
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={cn(
                          'flex cursor-pointer flex-col items-start gap-1.5 rounded-[12px] border p-3.5 text-left transition-[background-color,border-color] duration-[140ms]',
                          selected
                            ? plan.developerOnly
                              ? 'border-border-strong bg-surface-raised'
                              : 'border-accent-brand bg-accent-brand-soft/40'
                            : 'border-border bg-background/50 hover:bg-surface-raised',
                        )}
                      >
                        <div className='flex w-full items-center justify-between gap-2'>
                          <span className='inline-flex items-center gap-1.5 text-sm font-medium text-text'>
                            {plan.developerOnly && (
                              <Lock className='size-3.5 text-text-muted' strokeWidth={1.5} />
                            )}
                            <span>{plan.label}</span>
                          </span>
                          {isCurrent ? (
                            <Badge variant='success'>Current</Badge>
                          ) : plan.badge ? (
                            <Badge variant={plan.developerOnly ? 'default' : 'accent'}>
                              {plan.badge}
                            </Badge>
                          ) : null}
                        </div>

                        <div className='flex items-baseline gap-0.5'>
                          <span className='font-mono text-base font-medium text-text tabular-nums'>
                            {plan.price}
                          </span>
                          <span className='text-[11px] text-text-muted'>{plan.cadence}</span>
                        </div>

                        <span className='text-[11.5px] leading-snug text-text-muted'>
                          {plan.note}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedPlan.developerOnly ? (
                  <div className='rounded-[10px] border border-border-strong bg-surface-raised/70 px-3.5 py-2.5 text-xs leading-relaxed text-text-secondary'>
                    Lifetime access can only be purchased by the developer<br />Yeah... it's free because they are broke.
                  </div>
                ) : (
                  <ul className='grid grid-cols-1 gap-2 text-xs text-text-secondary sm:grid-cols-2'>
                    {PLAN_BENEFITS.map((item) => (
                      <li key={item} className='flex items-start gap-2'>
                        <Check
                          className='mt-0.5 size-3.5 shrink-0 text-accent-brand-ink'
                          strokeWidth={1.75}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className='flex flex-col gap-2'>
                  <Button
                    disabled={
                      selectedPlan.developerOnly ||
                      (subscription.isPlus && subscription.planId === selectedPlan.id)
                    }
                    onClick={() => setStep('payment')}
                    className='w-full'
                  >
                    {selectedPlan.developerOnly
                      ? 'Developer only (unavailable)'
                      : subscription.isPlus && subscription.planId === selectedPlan.id
                        ? 'Current plan'
                        : subscription.isPlus
                          ? `Switch to ${selectedPlan.label} (${selectedPlan.priceLabel})`
                          : `Continue with ${selectedPlan.label}`}
                  </Button>

                  {subscription.isPlus && (
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        onCancelPlus();
                        onOpenChange(false);
                      }}
                      className='w-full text-text-muted hover:text-destructive'
                    >
                      Cancel subscription
                    </Button>
                  )}
                </div>
              </DialogBody>
            </motion.div>
          )}

          {/* Step 2: Payment details */}
          {step === 'payment' && (
            <motion.form
              key='payment'
              onSubmit={handleCheckout}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: EASE }}
            >
              <DialogHeader>
                <div className='flex items-center gap-2'>
                  <button
                    type='button'
                    onClick={() => setStep('plan')}
                    aria-label='Back to plan'
                    className='-ml-1 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-text-muted hover:bg-sidebar-hover hover:text-text'
                  >
                    <ArrowLeft className='size-4' strokeWidth={1.5} />
                  </button>
                  <DialogTitle>Payment details</DialogTitle>
                </div>
                <DialogDescription>
                  CatGPT Plus ({selectedPlan.label}) · {selectedPlan.priceLabel}
                </DialogDescription>
              </DialogHeader>

              <DialogBody className='flex flex-col gap-4'>
                <div className='flex flex-col gap-1.5'>
                  <label htmlFor='pay-name' className='text-xs font-medium text-text-secondary'>
                    Cardholder name
                  </label>
                  <Input
                    id='pay-name'
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                  />
                </div>

                <div className='flex flex-col gap-1.5'>
                  <label htmlFor='pay-number' className='text-xs font-medium text-text-secondary'>
                    Card number
                  </label>
                  <div className='relative'>
                    <Input
                      id='pay-number'
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className='pr-9 font-mono tabular-nums'
                      required
                    />
                    <CreditCard
                      className='pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-text-muted'
                      strokeWidth={1.5}
                    />
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-3'>
                  <div className='flex flex-col gap-1.5'>
                    <label htmlFor='pay-exp' className='text-xs font-medium text-text-secondary'>
                      Expiry
                    </label>
                    <Input
                      id='pay-exp'
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className='font-mono tabular-nums'
                      required
                    />
                  </div>
                  <div className='flex flex-col gap-1.5'>
                    <label htmlFor='pay-cvc' className='text-xs font-medium text-text-secondary'>
                      CVC
                    </label>
                    <Input
                      id='pay-cvc'
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      className='font-mono tabular-nums'
                      required
                    />
                  </div>
                </div>

                <div className='flex items-center justify-between rounded-[10px] border border-border bg-background/60 px-3 py-2 text-xs text-text-muted'>
                  <span className='inline-flex items-center gap-1.5'>
                    <ShieldCheck className='size-3.5 text-success' strokeWidth={1.6} />
                    <span>256-bit SSL encrypted</span>
                  </span>
                  <span className='font-mono text-text tabular-nums'>
                    {selectedPlan.priceLabel}
                  </span>
                </div>

                <Button type='submit' className='w-full'>
                  Subscribe · {selectedPlan.priceLabel}
                </Button>
              </DialogBody>
            </motion.form>
          )}

          {/* Step 3: Processing */}
          {step === 'processing' && (
            <motion.div
              key='processing'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE }}
              className='flex flex-col gap-5 px-6 py-8'
            >
              <div className='flex flex-col items-center gap-2 text-center'>
                <div className='flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface-raised'>
                  <Loader2 className='size-5 animate-spin text-accent-brand-ink' strokeWidth={1.6} />
                </div>
                <h2 className='pt-1 text-base font-medium text-text'>Processing payment</h2>
                <p className='text-xs text-text-muted'>{PROCESSING_STAGES[stageIndex]}</p>
              </div>

              <Progress value={((stageIndex + 1) / PROCESSING_STAGES.length) * 100} />

              <ul className='flex flex-col gap-2 text-xs'>
                {PROCESSING_STAGES.map((label, idx) => {
                  const done = idx < stageIndex;
                  const active = idx === stageIndex;
                  return (
                    <li
                      key={label}
                      className={cn(
                        'flex items-center gap-2 transition-colors duration-[180ms]',
                        done
                          ? 'text-text-secondary'
                          : active
                            ? 'font-medium text-text'
                            : 'text-text-muted/60',
                      )}
                    >
                      {done ? (
                        <Check className='size-3.5 shrink-0 text-success' strokeWidth={1.75} />
                      ) : active ? (
                        <Loader2 className='size-3.5 shrink-0 animate-spin text-accent-brand-ink' strokeWidth={1.6} />
                      ) : (
                        <span className='inline-block size-3.5 shrink-0 rounded-full border border-border-strong' />
                      )}
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <motion.div
              key='success'
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24, ease: EASE }}
              className='flex flex-col items-center gap-4 px-6 py-9 text-center'
            >
              <div className='flex h-12 w-12 items-center justify-center rounded-full bg-success-bg text-success'>
                <Check className='size-6' strokeWidth={1.75} />
              </div>
              <div className='flex flex-col gap-1'>
                <h2 className='font-serif text-[26px] font-normal tracking-[-0.02em] text-text'>
                  Welcome to CatGPT Plus
                </h2>
                <p className='text-xs text-text-secondary'>
                  {selectedPlan.label} plan active ·{' '}
                  {activatedSub ? formatPlanExpiry(activatedSub) : selectedPlan.note}.
                </p>
              </div>
              <Button onClick={() => onOpenChange(false)} className='mt-2 w-full'>
                Continue to CatGPT
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
