'use client';

import { tokenizeCaptionWords } from '@/lib/audio/speech';

export interface CaptionBarProps {
  text: string;
  activeWordIndex: number;
  isPlaying: boolean;
  visible: boolean;
}

export function CaptionBar({ text, activeWordIndex, isPlaying, visible }: CaptionBarProps) {
  if (!visible) return null;
  const words = tokenizeCaptionWords(text);

  return (
    <div
      aria-live="polite"
      aria-label="Live narration captions"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-center text-sm leading-relaxed text-[var(--text-secondary)]"
    >
      {words.map((word, index) => {
        const isCurrent = isPlaying && index === activeWordIndex;
        const isSpoken = isPlaying && index < activeWordIndex;
        return (
          <span
            key={`${index}-${word}`}
            className={
              isCurrent
                ? 'mx-0.5 inline-block rounded bg-[var(--accent-soft)] px-1 font-semibold text-[var(--accent-primary)]'
                : isSpoken
                  ? 'mx-0.5 inline-block text-[var(--text-primary)]'
                  : 'mx-0.5 inline-block'
            }
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}
