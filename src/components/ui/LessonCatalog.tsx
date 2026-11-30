'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { useIsClient } from '@/components/safety/AuthorisedNotice';
import { usePlayerStore } from '@/lib/store/playerStore';

export interface LessonCardSummary {
  id: string;
  route: string;
  module: string;
  title: string;
  description: string;
  level: string;
  scenario: string;
  sceneCount: number;
  estimatedMinutes?: number;
}

export function LessonCatalog({ lessons }: { lessons: LessonCardSummary[] }) {
  const isClient = useIsClient();
  const progressByLesson = usePlayerStore((s) => s.progressByLesson);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {lessons.map((lesson) => {
        const prog = isClient ? progressByLesson[lesson.id] : undefined;
        const visitedCount = prog?.visitedScenes.length ?? 0;
        const pct = Math.min(
          100,
          Math.round((visitedCount / Math.max(1, lesson.sceneCount)) * 100),
        );

        return (
          <Link
            key={lesson.id}
            href={`/${lesson.route}`}
            className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xs transition-all hover:border-[var(--accent-primary)] hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                  {lesson.module.replace('-', ' ')}
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] capitalize">
                  {lesson.level}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                {lesson.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {lesson.description}
              </p>
            </div>

            <div className="mt-5 space-y-3 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {lesson.sceneCount} scenes
                  {lesson.estimatedMinutes ? ` · ${lesson.estimatedMinutes} min` : ''}
                </span>
                {prog?.completed ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {prog.quizScore !== undefined
                      ? `Quiz ${prog.quizScore}/${prog.quizTotal}`
                      : 'Completed'}
                  </span>
                ) : (
                  <span className="font-mono">{pct}% viewed</span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-[var(--accent-primary)]">
                <span className="inline-flex items-center gap-1 text-[11px] font-normal text-[var(--text-muted)]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Orbit Bank Lab
                </span>
                <span className="inline-flex items-center gap-1">
                  Open Lesson
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
