import type { LanguageCode } from '@/lib/schema/lesson';

export function tokenizeCaptionWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

export function estimateNarrationDurationSec(text: string, speed: number): number {
  const words = tokenizeCaptionWords(text);
  const safeSpeed = Math.max(0.5, speed);
  // Friendly teacher cadence ~145 words/minute (2.4 words/sec)
  return Math.max(4.5, words.length / 2.4 / safeSpeed);
}

export function getSpeechLangTag(lang: LanguageCode): string {
  switch (lang) {
    case 'te':
      return 'te-IN';
    case 'hi':
      return 'hi-IN';
    default:
      return 'en-US';
  }
}

export function getVoicesForLanguage(lang: LanguageCode): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  const prefix = lang;
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  return matching.length > 0 ? matching : voices;
}

export function mapCharIndexToWordIndex(text: string, charIndex: number): number {
  const prefix = text.slice(0, Math.max(0, charIndex + 1));
  const words = prefix.trim().split(/\s+/).filter(Boolean);
  return Math.max(0, words.length - 1);
}

export interface SpeakCallbacks {
  onWordIndex: (index: number) => void;
  onComplete: () => void;
}

/**
 * Tier 1 MVP SpeechSynthesis narrator with a deterministic word-cadence fallback timer
 * so captions always advance smoothly even when voices are muted, missing, or silent in headless mode.
 */
export class NarrationSession {
  private wordTimer: ReturnType<typeof setInterval> | null = null;
  private endTimer: ReturnType<typeof setTimeout> | null = null;
  private stopped = false;

  start(
    text: string,
    options: {
      voiceEnabled: boolean;
      speed: number;
      volume: number;
      language: LanguageCode;
      voiceURI: string | null;
      minDurationMs: number;
    },
    callbacks: SpeakCallbacks,
  ) {
    this.stop();
    this.stopped = false;

    const words = tokenizeCaptionWords(text);
    const totalWords = Math.max(1, words.length);
    const speechDurationMs = Math.max(
      options.minDurationMs,
      estimateNarrationDurationSec(text, options.speed) * 1000,
    );

    let currentWord = 0;
    let boundaryEventsSeen = false;
    let speechFinished = false;
    let minDurationElapsed = false;

    const tryFinish = () => {
      if (this.stopped) return;
      if (speechFinished && minDurationElapsed) {
        this.clearTimers();
        callbacks.onComplete();
      }
    };

    // Enforce minimum scene duration
    this.endTimer = setTimeout(() => {
      minDurationElapsed = true;
      tryFinish();
    }, options.minDurationMs);

    // Fallback word progression synced to estimated speech pace
    const intervalMs = Math.max(140, Math.round(speechDurationMs / totalWords));
    callbacks.onWordIndex(0);
    this.wordTimer = setInterval(() => {
      if (this.stopped || boundaryEventsSeen) return;
      currentWord = Math.min(totalWords - 1, currentWord + 1);
      callbacks.onWordIndex(currentWord);
    }, intervalMs);

    const canSpeak =
      options.voiceEnabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (canSpeak) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = options.speed;
        utterance.volume = options.volume;
        utterance.lang = getSpeechLangTag(options.language);

        const available = getVoicesForLanguage(options.language);
        const chosen = options.voiceURI
          ? available.find((v) => v.voiceURI === options.voiceURI)
          : (available.find((v) => v.default) ?? available[0]);
        if (chosen) {
          utterance.voice = chosen;
        }

        utterance.onboundary = (event) => {
          if (this.stopped) return;
          if (typeof event.charIndex === 'number') {
            boundaryEventsSeen = true;
            const mapped = mapCharIndexToWordIndex(text, event.charIndex);
            callbacks.onWordIndex(Math.min(totalWords - 1, mapped));
          }
        };

        utterance.onend = () => {
          speechFinished = true;
          callbacks.onWordIndex(totalWords - 1);
          tryFinish();
        };

        utterance.onerror = () => {
          speechFinished = true;
          tryFinish();
        };

        window.speechSynthesis.speak(utterance);

        // Safety timer in case SpeechSynthesis stalls silently in headless browsers
        setTimeout(() => {
          if (!this.stopped && !speechFinished) {
            speechFinished = true;
            tryFinish();
          }
        }, speechDurationMs + 2500);
        return;
      } catch {
        // Fall through cleanly to muted/fallback duration
      }
    }

    // Muted or unsupported environment: finish at estimated narration duration
    setTimeout(() => {
      speechFinished = true;
      callbacks.onWordIndex(totalWords - 1);
      tryFinish();
    }, speechDurationMs);
  }

  private clearTimers() {
    if (this.wordTimer) {
      clearInterval(this.wordTimer);
      this.wordTimer = null;
    }
    if (this.endTimer) {
      clearTimeout(this.endTimer);
      this.endTimer = null;
    }
  }

  stop() {
    this.stopped = true;
    this.clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancellation errors on torn-down windows.
      }
    }
  }
}
