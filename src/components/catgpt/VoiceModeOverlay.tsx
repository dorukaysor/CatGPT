import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react';
import { CatMark } from '@/components/cat-mark';
import { playSynthesizedMeow } from '@/lib/meow-audio';
import { generateCatResponse, generateVoiceMeow } from '@/lib/meow-generator';
import type { LanguageCode, ModelId } from '@/lib/types';

type VoicePhase = 'listening' | 'thinking' | 'speaking';

interface VoiceModeOverlayProps {
  open: boolean;
  language: LanguageCode;
  modelId: ModelId;
  muted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
  onCommitTurn: (userText: string, replyText: string, reasoning: string[], reasoningMs: number) => void;
}

export function VoiceModeOverlay({
  open,
  language,
  modelId,
  muted,
  onToggleMute,
  onClose,
  onCommitTurn,
}: VoiceModeOverlayProps) {
  const [phase, setPhase] = React.useState<VoicePhase>('listening');
  const [transcript, setTranscript] = React.useState('');
  const [reply, setReply] = React.useState('');
  const timers = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  const runCycle = React.useCallback(() => {
    clearTimers();
    setPhase('listening');
    setTranscript('');
    setReply('');

    const listenMs = 2400 + Math.random() * 1400;
    const t1 = window.setTimeout(() => {
      const userLine = generateVoiceMeow(language);
      setTranscript(userLine);
      setPhase('thinking');

      const thinkMs = 750 + Math.random() * 350;
      const t2 = window.setTimeout(() => {
        const payload = generateCatResponse(userLine, language, modelId);
        setReply(payload.content);
        setPhase('speaking');
        playSynthesizedMeow(Math.random() < 0.3 ? 'chirp' : 'meow', muted);
        onCommitTurn(userLine, payload.content, payload.reasoning, payload.reasoningMs);

        const t3 = window.setTimeout(() => {
          setPhase('listening');
        }, 2600);
        timers.current.push(t3);
      }, thinkMs);
      timers.current.push(t2);
    }, listenMs);
    timers.current.push(t1);
  }, [clearTimers, language, modelId, muted, onCommitTurn]);

  React.useEffect(() => {
    if (!open) {
      clearTimers();
      return;
    }
    runCycle();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimers();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, runCycle, clearTimers, onClose]);

  const phaseLabel = {
    listening: 'Listening…',
    thinking: 'Thinking…',
    speaking: 'Speaking…',
  }[phase];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role='dialog'
          aria-modal='true'
          aria-label='Voice mode'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className='fixed inset-0 z-[var(--z-modal)] flex flex-col items-center justify-between bg-background px-6 py-10'
        >
          <div className='flex w-full max-w-xl items-center justify-between'>
            <span className='text-xs font-medium text-text-muted'>Voice mode</span>
            <button
              type='button'
              onClick={onClose}
              aria-label='Close voice mode'
              className='inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-[background-color,color] duration-[140ms] hover:bg-surface-raised hover:text-text'
            >
              <X className='size-4' strokeWidth={1.5} />
            </button>
          </div>

          <div className='flex flex-col items-center gap-8 text-center'>
            <div className='relative flex h-36 w-36 items-center justify-center'>
              {phase !== 'thinking' && (
                <>
                  <span
                    className='cat-voice-ring absolute inset-0 rounded-full border border-accent-brand/50'
                    aria-hidden='true'
                  />
                  <span
                    className='cat-voice-ring absolute inset-0 rounded-full border border-accent-brand/35'
                    style={{ animationDelay: '0.6s' }}
                    aria-hidden='true'
                  />
                </>
              )}
              <motion.button
                type='button'
                onClick={runCycle}
                whileTap={{ scale: 0.96 }}
                aria-label='Repeat meow cycle'
                className='relative z-10 flex h-28 w-28 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-surface shadow-md transition-[border-color] duration-[180ms] hover:border-accent-brand'
              >
                <CatMark size={40} active={phase === 'speaking'} strokeWidth={1.4} />
              </motion.button>
            </div>

            <div className='flex max-w-md flex-col gap-2'>
              <div className='text-sm font-medium text-text'>{phaseLabel}</div>
              {transcript && (
                <p className='text-xs text-text-muted'>Heard: “{transcript}”</p>
              )}
              {reply && phase === 'speaking' && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='pt-1 font-serif text-xl text-text'
                >
                  {reply}
                </motion.p>
              )}
            </div>
          </div>

          <div className='flex items-center gap-3'>
            <button
              type='button'
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className='inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-xs font-medium text-text transition-[background-color] duration-[140ms] hover:bg-surface-raised'
            >
              {muted ? (
                <>
                  <VolumeX className='size-4 text-text-muted' strokeWidth={1.5} />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className='size-4 text-text-secondary' strokeWidth={1.5} />
                  <span>Sound on</span>
                </>
              )}
            </button>

            <button
              type='button'
              onClick={runCycle}
              className='inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-raised px-4 text-xs font-medium text-text transition-[background-color] duration-[140ms] hover:bg-border'
            >
              {phase === 'listening' ? (
                <Mic className='size-4 text-accent-brand-ink' strokeWidth={1.5} />
              ) : (
                <MicOff className='size-4 text-text-muted' strokeWidth={1.5} />
              )}
              <span>Speak again</span>
            </button>

            <button
              type='button'
              onClick={onClose}
              className='btn-primary-highlight inline-flex h-11 cursor-pointer items-center rounded-full bg-primary px-5 text-xs font-medium text-primary-foreground transition-[background-color] duration-[140ms] hover:bg-primary-hover'
            >
              End
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
