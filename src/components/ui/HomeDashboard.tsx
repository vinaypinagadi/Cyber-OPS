'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  FileCode2,
  Layers,
  PlayCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useIsClient } from '@/components/safety/AuthorisedNotice';
import { LessonCatalog, type LessonCardSummary } from '@/components/ui/LessonCatalog';
import { ProgressRing } from '@/components/ui/ProgressRing';
import type { ModuleMeta } from '@/lib/content/loader';
import { usePlayerStore } from '@/lib/store/playerStore';

export interface HomeDashboardProps {
  modules: ModuleMeta[];
  lessons: LessonCardSummary[];
  cheatSheets: Array<{ id: string; title: string; summary: string; tags: string[] }>;
}

export function HomeDashboard({ modules, lessons, cheatSheets }: HomeDashboardProps) {
  const isClient = useIsClient();
  const progressByLesson = usePlayerStore((s) => s.progressByLesson);
  const lastLesson = usePlayerStore((s) => s.lastLesson);
  const bookmarks = usePlayerStore((s) => s.bookmarks);

  const continueTarget =
    (isClient && lastLesson) ||
    (lessons[0] ? { id: lessons[0].id, route: lessons[0].route, title: lessons[0].title } : null);

  const bookmarkedLessons = isClient
    ? lessons.filter((l) => bookmarks.some((b) => b.itemType === 'lesson' && b.itemId === l.id))
    : [];

  const bookmarkedSheets = isClient
    ? cheatSheets.filter((s) =>
        bookmarks.some((b) => b.itemType === 'cheatsheet' && b.itemId === s.id),
      )
    : [];

  return (
    <div className="space-y-8">
      {/* Hero + Continue Learning */}
      <section className="grid gap-6 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm lg:grid-cols-[1.5fr_1fr] lg:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
            100% Local-First · Offline &amp; Classroom LAN Ready
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            CyberOPS: Interactive Cybersecurity Course
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Every concept is an animated isometric diagram inside Orbit Bank&apos;s isolated lab
            network — paired with live voice captions, telemetry logs, quizzes, and printable cheat
            sheets.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {continueTarget && (
              <Link
                href={`/${continueTarget.route}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>{isClient && lastLesson ? 'Continue Learning' : 'Start Learning'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/cheatsheets"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
            >
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>Cheat Sheets ({cheatSheets.length})</span>
            </Link>
            <Link
              href="/readme"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-400 transition-all hover:bg-cyan-500/20 hover:border-cyan-400"
            >
              <Sparkles className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <span>Animated Tour / README</span>
            </Link>
            <Link
              href="/legal"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
            >
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Authorised Testing Policy</span>
            </Link>
          </div>
        </div>

        {/* Continue Learning Status Tile */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
              {isClient && lastLesson ? 'Resume Where You Left Off' : 'Recommended Start'}
            </span>
            {continueTarget ? (
              <>
                <h2 className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
                  {continueTarget.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Press{' '}
                  <kbd className="rounded border border-[var(--border-subtle)] px-1 font-mono">
                    Ctrl+K
                  </kbd>{' '}
                  anytime to search across lessons, glossary definitions, and commands.
                </p>
              </>
            ) : null}
          </div>

          {continueTarget && (
            <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {isClient && progressByLesson[continueTarget.id]?.completed
                  ? 'Completed'
                  : isClient && progressByLesson[continueTarget.id]
                    ? `${progressByLesson[continueTarget.id].visitedScenes.length} scenes viewed`
                    : '8 interactive scenes'}
              </span>
              <Link
                href={`/${continueTarget.route}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Bookmarked Items (when present) */}
      {(bookmarkedLessons.length > 0 || bookmarkedSheets.length > 0) && (
        <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">Your Bookmarks</h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {bookmarkedLessons.map((lesson) => (
              <Link
                key={`bm-lesson-${lesson.id}`}
                href={`/${lesson.route}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                {lesson.title}
              </Link>
            ))}
            {bookmarkedSheets.map((sheet) => (
              <Link
                key={`bm-sheet-${sheet.id}`}
                href={`/cheatsheets/${sheet.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <FileCode2
                  className="h-3.5 w-3.5 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                {sheet.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 14-Module Curriculum Map */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              14-Module Curriculum Map
            </h2>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {lessons.length} live interactive lessons ·{' '}
            {modules.reduce((s, m) => s + m.plannedLessons, 0)} planned across 14 modules
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => {
            const modLessons = lessons.filter((l) => l.module === mod.slug);
            const completedCount = isClient
              ? modLessons.filter((l) => progressByLesson[l.id]?.completed).length
              : 0;
            const percent =
              modLessons.length > 0 ? Math.round((completedCount / modLessons.length) * 100) : 0;

            return (
              <Link
                key={mod.slug}
                href={`/modules/${mod.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xs transition-all hover:border-[var(--accent-primary)] hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] font-bold text-[var(--accent-primary)] uppercase">
                      Module {mod.order}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {mod.title}
                    </h3>
                  </div>
                  <ProgressRing percent={percent} />
                </div>

                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {mod.summary}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-[11px]">
                  <span className="font-mono text-[var(--text-muted)]">
                    {modLessons.length} / {mod.plannedLessons} lessons ready
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)]">
                    Open Module
                    <ArrowRight
                      className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Available Interactive Lessons Quick Shelf */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Ready-to-Play Interactive Lessons ({lessons.length})
            </h2>
          </div>
        </div>

        <LessonCatalog lessons={lessons} />
      </section>
    </div>
  );
}
