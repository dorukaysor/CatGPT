import * as React from 'react';
import { Monitor, Moon, Sparkles, Sun, Trash2, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge, Separator } from '@/components/ui/primitives';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UI_STRINGS } from '@/lib/i18n';
import { playSynthesizedMeow } from '@/lib/meow-audio';
import { LANGUAGE_LIST } from '@/lib/meow-generator';
import { formatPlanExpiry, PLUS_PLAN_MAP } from '@/lib/plans';
import type { BubbleStyle, FontScale, LanguageCode, Settings, Subscription, ThemeMode } from '@/lib/types';
import { cn } from '@/lib/utils';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: Settings;
  subscription: Subscription;
  onUpdateSettings: (patch: Partial<Settings>) => void;
  onOpenPaywall: () => void;
  onCancelPlus: () => void;
  onClearAllData: () => void;
}

export function SettingsDialog({
  open,
  onOpenChange,
  settings,
  subscription,
  onUpdateSettings,
  onOpenPaywall,
  onCancelPlus,
  onClearAllData,
}: SettingsDialogProps) {
  const [tab, setTab] = React.useState('general');
  const [confirmClear, setConfirmClear] = React.useState(false);

  React.useEffect(() => {
    if (!open) setConfirmClear(false);
  }, [open]);

  const ui = UI_STRINGS[settings.language] ?? UI_STRINGS.en;
  const themeOptions: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'light', label: ui.light, icon: Sun },
    { id: 'dark', label: ui.dark, icon: Moon },
    { id: 'system', label: ui.system, icon: Monitor },
  ];

  const fontOptions: Array<{ id: FontScale; label: string }> = [
    { id: 'compact', label: 'Compact' },
    { id: 'default', label: 'Default' },
    { id: 'large', label: 'Large' },
  ];

  const bubbleOptions: Array<{ id: BubbleStyle; label: string; desc: string }> = [
    { id: 'minimal', label: 'Minimal', desc: 'Clean editorial layout' },
    { id: 'bubble', label: 'Bubble', desc: 'Framed message cards' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-xl' onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>{ui.settingsTitle}</DialogTitle>
          <DialogDescription>
            {ui.settingsDesc}
          </DialogDescription>
        </DialogHeader>

        <DialogBody className='flex flex-col gap-5'>
          <Tabs value={tab} onValueChange={setTab} className='gap-5'>
            <TabsList className='w-full justify-start overflow-x-auto'>
              <TabsTrigger value='general'>{ui.tabGeneral}</TabsTrigger>
              <TabsTrigger value='appearance'>{ui.tabAppearance}</TabsTrigger>
              <TabsTrigger value='voice'>{ui.tabVoice}</TabsTrigger>
              <TabsTrigger value='subscription'>{ui.tabSubscription}</TabsTrigger>
            </TabsList>

            {/* General */}
            <TabsContent value='general' className='flex flex-col gap-5'>
              <div className='flex flex-col gap-2.5'>
                <div>
                  <div className='text-xs font-medium text-text'>{ui.language}</div>
                  <div className='text-xs text-text-muted'>
                    Choose the preferred interface and response language.
                  </div>
                </div>
                <div className='grid grid-cols-2 gap-2 sm:grid-cols-3'>
                  {LANGUAGE_LIST.map((pack) => {
                    const active = settings.language === pack.code;
                    return (
                      <button
                        key={pack.code}
                        type='button'
                        onClick={() => onUpdateSettings({ language: pack.code as LanguageCode })}
                        className={cn(
                          'flex cursor-pointer flex-col items-start gap-0.5 rounded-[10px] border px-3 py-2 text-left transition-[background-color,border-color] duration-[140ms]',
                          active
                            ? 'border-accent-brand bg-accent-brand-soft/50 text-text'
                            : 'border-border bg-background/50 text-text-secondary hover:bg-surface-raised hover:text-text',
                        )}
                      >
                        <span className='text-xs font-medium text-text'>{pack.nativeLabel}</span>
                        <span className='truncate text-[11px] text-text-muted'>{pack.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div className='flex items-center justify-between gap-4'>
                <div>
                  <div className='text-xs font-medium text-text'>{ui.keepReasoning}</div>
                  <div className='text-xs text-text-muted'>
                    Show reasoning steps after each response finishes.
                  </div>
                </div>
                <Switch
                  checked={settings.reasoningExpandedByDefault}
                  onCheckedChange={(v) => onUpdateSettings({ reasoningExpandedByDefault: v })}
                  aria-label='Keep reasoning expanded'
                />
              </div>

              <Separator />

              <div className='flex items-center justify-between gap-4'>
                <div>
                  <div className='text-xs font-medium text-text'>{ui.clearLocalData}</div>
                  <div className='text-xs text-text-muted'>
                    Deletes all chats, gallery images, and settings.
                  </div>
                </div>
                {confirmClear ? (
                  <div className='flex items-center gap-1.5'>
                    <Button variant='outline' size='xs' onClick={() => setConfirmClear(false)}>
                      {ui.cancel}
                    </Button>
                    <Button
                      variant='destructive'
                      size='xs'
                      onClick={() => {
                        onClearAllData();
                        setConfirmClear(false);
                        onOpenChange(false);
                      }}
                    >
                      {ui.confirm}
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => setConfirmClear(true)}
                    className='text-destructive hover:bg-error-bg'
                  >
                    <Trash2 className='size-3.5' strokeWidth={1.5} />
                    <span>{ui.clearAll}</span>
                  </Button>
                )}
              </div>
            </TabsContent>

            {/* Appearance */}
            <TabsContent value='appearance' className='flex flex-col gap-5'>
              <div className='flex flex-col gap-2.5'>
                <div className='text-xs font-medium text-text'>{ui.theme}</div>
                <div className='grid grid-cols-3 gap-2'>
                  {themeOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = settings.theme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type='button'
                        onClick={() => onUpdateSettings({ theme: opt.id })}
                        className={cn(
                          'flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border text-xs font-medium transition-[background-color,border-color,color] duration-[140ms]',
                          active
                            ? 'border-accent-brand bg-accent-brand-soft/50 text-text'
                            : 'border-border bg-background/50 text-text-secondary hover:bg-surface-raised hover:text-text',
                        )}
                      >
                        <Icon className='size-4' strokeWidth={1.5} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className='flex flex-col gap-2.5'>
                <div className='text-xs font-medium text-text'>{ui.readingScale}</div>
                <div className='grid grid-cols-3 gap-2'>
                  {fontOptions.map((opt) => {
                    const active = settings.fontScale === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type='button'
                        onClick={() => onUpdateSettings({ fontScale: opt.id })}
                        className={cn(
                          'h-9 cursor-pointer rounded-[9px] border text-xs font-medium transition-[background-color,border-color,color] duration-[140ms]',
                          active
                            ? 'border-accent-brand bg-accent-brand-soft/50 text-text'
                            : 'border-border bg-background/50 text-text-secondary hover:bg-surface-raised hover:text-text',
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className='flex flex-col gap-2.5'>
                <div className='text-xs font-medium text-text'>{ui.messageLayout}</div>
                <div className='grid grid-cols-2 gap-2'>
                  {bubbleOptions.map((opt) => {
                    const active = settings.bubbleStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type='button'
                        onClick={() => onUpdateSettings({ bubbleStyle: opt.id })}
                        className={cn(
                          'flex cursor-pointer flex-col items-start gap-0.5 rounded-[10px] border px-3.5 py-2.5 text-left transition-[background-color,border-color] duration-[140ms]',
                          active
                            ? 'border-accent-brand bg-accent-brand-soft/50'
                            : 'border-border bg-background/50 hover:bg-surface-raised',
                        )}
                      >
                        <span className='text-xs font-medium text-text'>{opt.label}</span>
                        <span className='text-[11px] text-text-muted'>{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </TabsContent>

            {/* Voice */}
            <TabsContent value='voice' className='flex flex-col gap-5'>
              <div className='flex items-center justify-between gap-4'>
                <div>
                  <div className='text-xs font-medium text-text'>{ui.voiceOutput}</div>
                  <div className='text-xs text-text-muted'>
                    Enable spoken responses during Voice mode.
                  </div>
                </div>
                <Switch
                  checked={!settings.voiceMuted}
                  onCheckedChange={(on) => onUpdateSettings({ voiceMuted: !on })}
                  aria-label='Toggle voice output'
                />
              </div>

              <div className='flex items-center justify-between gap-4 rounded-[12px] border border-border bg-background/60 p-3.5'>
                <span className='text-xs text-text-secondary'>Preview assistant voice</span>
                <div className='flex gap-1.5'>
                  <Button
                    variant='outline'
                    size='xs'
                    onClick={() => playSynthesizedMeow('meow', settings.voiceMuted)}
                  >
                    <Volume2 className='size-3.5' strokeWidth={1.5} />
                    <span>Sample 1</span>
                  </Button>
                  <Button
                    variant='outline'
                    size='xs'
                    onClick={() => playSynthesizedMeow('purr', settings.voiceMuted)}
                  >
                    <Volume2 className='size-3.5' strokeWidth={1.5} />
                    <span>Sample 2</span>
                  </Button>
                </div>
              </div>

              <Separator />

              <div className='flex items-center justify-between gap-4'>
                <div>
                  <div className='text-xs font-medium text-text'>{ui.autoReadback}</div>
                  <div className='text-xs text-text-muted'>
                    Automatically read new responses aloud.
                  </div>
                </div>
                <Switch
                  checked={settings.autoReadback}
                  onCheckedChange={(v) => onUpdateSettings({ autoReadback: v })}
                  aria-label='Auto-readback toggle'
                />
              </div>
            </TabsContent>

            {/* Subscription */}
            <TabsContent value='subscription' className='flex flex-col gap-4'>
              <div className='flex flex-col gap-3 rounded-[14px] border border-border bg-background/60 p-4'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <span className='text-sm font-medium text-text'>
                      {subscription.isPlus
                        ? `CatGPT Plus · ${subscription.planId ? PLUS_PLAN_MAP[subscription.planId].label : 'Monthly'}`
                        : 'Free'}
                    </span>
                    <Badge variant={subscription.isPlus ? 'accent' : 'default'}>
                      {subscription.isPlus ? 'Active' : 'Current'}
                    </Badge>
                  </div>
                  <span className='font-mono text-xs text-text-muted tabular-nums'>
                    {subscription.isPlus ? subscription.priceLabel ?? '$9.99/month' : '$0.00/mo'}
                  </span>
                </div>
                <p className='text-xs leading-relaxed text-text-secondary'>
                  {subscription.isPlus
                    ? `${formatPlanExpiry(subscription)}. Priority access, faster responses, and full access to Image studio and GPTs.`
                    : 'Upgrade to CatGPT Plus (Weekly, Monthly, or Yearly) for priority access, faster responses, and extended GPT capabilities.'}
                </p>
                <div className='flex flex-wrap gap-2 pt-1'>
                  {subscription.isPlus ? (
                    <>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          onOpenChange(false);
                          onOpenPaywall();
                        }}
                      >
                        {ui.changePlan}
                      </Button>
                      <Button variant='ghost' size='sm' onClick={onCancelPlus} className='text-text-muted hover:text-destructive'>
                        {ui.cancelSub}
                      </Button>
                    </>
                  ) : (
                    <Button
                      size='sm'
                      onClick={() => {
                        onOpenChange(false);
                        onOpenPaywall();
                      }}
                    >
                      <Sparkles className='size-3.5' strokeWidth={1.5} />
                      <span>{ui.upgradeToPlus}</span>
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
