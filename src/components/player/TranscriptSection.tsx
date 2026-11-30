'use client';

import { BookOpen, Calendar, ExternalLink, UserCheck } from 'lucide-react';
import { GlossaryBadge } from '@/components/ui/GlossaryBadge';
import type { GlossaryEntry } from '@/lib/content/loader';
import { resolveLocalizedText, type LanguageCode, type Lesson } from '@/lib/schema/lesson';

export interface TranscriptSectionProps {
  lesson: Lesson;
  currentSceneIndex: number;
  language: LanguageCode;
  glossaryMap: Record<string, GlossaryEntry>;
  onSelectScene: (index: number) => void;
}

export function TranscriptSection({
  lesson,
  currentSceneIndex,
  language,
  glossaryMap,
  onSelectScene,
}: TranscriptSectionProps) {
  return (
    <section
      aria-labelledby="lesson-transcript-heading"
      className="space-y-6 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h2
            id="lesson-transcript-heading"
            className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]"
          >
            <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            Full Lesson Transcript &amp; Study Notes
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Click any scene below to jump directly to that diagram step.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {lesson.author}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Updated {lesson.lastUpdated}
          </span>
        </div>
      </div>

      {/* Transcript list */}
      <ol className="space-y-2.5">
        {lesson.scenes.map((scene, idx) => {
          const active = idx === currentSceneIndex;
          const text = resolveLocalizedText(scene.narration, language);
          return (
            <li key={`${idx}-${scene.title}`}>
              <button
                type="button"
                onClick={() => onSelectScene(idx)}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                    {idx + 1}.
                  </span>
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {scene.title}
                  </span>
                  <span className="rounded-full bg-[var(--bg-card)] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    {scene.type}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {text}
                </p>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Glossary Terms */}
      {lesson.glossary.length > 0 && (
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
            Key Terms (click to inspect)
          </h3>
          <div className="flex flex-wrap gap-2">
            {lesson.glossary.map((term) => (
              <GlossaryBadge key={term} term={term} entry={glossaryMap[term]} />
            ))}
          </div>
        </div>
      )}

      {/* Official References */}
      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
          Official References
        </h3>
        <ul className="flex flex-wrap gap-3">
          {lesson.references.map((url) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] underline underline-offset-2 hover:opacity-80"
              >
                <span>{url}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
