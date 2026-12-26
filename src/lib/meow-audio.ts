/**
 * Real recorded cat vocalization player using local audio assets in /public/audio/.
 *   - cat-meow-1.mp3  (classic domestic cat meow)
 *   - cat-meow-2.mp3  (short crisp cat meow)
 *   - cat-purr.ogg    (close-up cat purr)
 */

export type MeowVariant = 'meow' | 'chirp' | 'purr';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const MEOW_TRACKS = [`${BASE}/audio/cat-meow-1.mp3`, `${BASE}/audio/cat-meow-2.mp3`] as const;
const PURR_TRACK = `${BASE}/audio/cat-purr.ogg`;

let lastMeowIdx = -1;
let activeAudio: HTMLAudioElement | null = null;
const audioCache = new Map<string, HTMLAudioElement>();

function getAudioElement(src: string): HTMLAudioElement {
  let el = audioCache.get(src);
  if (!el) {
    el = new Audio(src);
    el.preload = 'auto';
    audioCache.set(src, el);
  }
  return el;
}

export function stopCatAudio(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
}

export function playSynthesizedMeow(variant: MeowVariant = 'meow', muted = false): void {
  if (muted || typeof window === 'undefined' || typeof Audio === 'undefined') return;

  stopCatAudio();

  let src: string;
  if (variant === 'purr') {
    src = PURR_TRACK;
  } else if (variant === 'chirp') {
    src = MEOW_TRACKS[1];
  } else {
    const nextIdx = lastMeowIdx === -1 ? Math.floor(Math.random() * MEOW_TRACKS.length) : (lastMeowIdx + 1) % MEOW_TRACKS.length;
    lastMeowIdx = nextIdx;
    src = MEOW_TRACKS[nextIdx];
  }

  const audio = getAudioElement(src);
  audio.volume = variant === 'purr' ? 0.78 : 0.85;
  audio.currentTime = 0;
  activeAudio = audio;

  audio.play().catch(() => {
    // If OGG purr is unsupported (e.g. older Safari), fall back to real MP3 meow
    if (src === PURR_TRACK) {
      const fallback = getAudioElement(MEOW_TRACKS[0]);
      fallback.volume = 0.8;
      fallback.currentTime = 0;
      activeAudio = fallback;
      fallback.play().catch(() => {});
    }
  });
}
