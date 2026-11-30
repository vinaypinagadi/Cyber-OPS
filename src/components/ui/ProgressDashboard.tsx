'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, HardDrive, Trash2, Upload } from 'lucide-react';
import { useIsClient } from '@/components/safety/AuthorisedNotice';
import { checkIndexedDbAvailable } from '@/lib/storage/indexedDb';
import {
  usePlayerStore,
  type BookmarkItem,
  type LessonProgressEntry,
} from '@/lib/store/playerStore';

export interface LessonLookupItem {
  id: string;
  route: string;
  title: string;
  module: string;
  sceneCount: number;
}

export function ProgressDashboard({ lessons }: { lessons: LessonLookupItem[] }) {
  const isClient = useIsClient();
  const progressByLesson = usePlayerStore((s) => s.progressByLesson);
  const bookmarks = usePlayerStore((s) => s.bookmarks);
  const lastLesson = usePlayerStore((s) => s.lastLesson);
  const importProgressSnapshot = usePlayerStore((s) => s.importProgressSnapshot);
  const clearAllProgress = usePlayerStore((s) => s.clearAllProgress);

  const [idbReady, setIdbReady] = useState<boolean | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    checkIndexedDbAvailable()
      .then((ok) => setIdbReady(ok))
      .catch(() => setIdbReady(false));
  }, []);

  const entries = isClient ? Object.entries(progressByLesson) : [];
  const completedCount = entries.filter(([, entry]) => entry.completed).length;
  const lessonMap = new Map(lessons.map((l) => [l.id, l]));

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      progressByLesson,
      bookmarks,
      lastLesson,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cyberops-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Exported your IndexedDB progress backup.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        progressByLesson?: Record<string, LessonProgressEntry>;
        bookmarks?: BookmarkItem[];
        lastLesson?: { id: string; route: string; title: string } | null;
      };
      importProgressSnapshot({
        progressByLesson: parsed.progressByLesson ?? {},
        bookmarks: parsed.bookmarks ?? [],
        lastLesson: parsed.lastLesson ?? null,
      });
      setStatusMessage('Imported progress backup into IndexedDB.');
    } catch {
      setStatusMessage('Could not read backup file. Please choose a valid CyberOPS JSON export.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Local Progress (No Login · IndexedDB)
            </h1>
          </div>
          <span className="rounded-full bg-[var(--badge-defence-bg)] px-3 py-1 font-mono text-xs font-bold text-[var(--badge-defence-text)]">
            {idbReady === false ? 'Fallback Storage' : 'IndexedDB Active'}
          </span>
        </div>

        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          CyberOPS requires zero accounts or logins. Your completed lessons, quiz scores, bookmarks,
          and narration preferences are stored directly in your browser&apos;s{' '}
          <code className="font-mono">IndexedDB</code> (
          <code className="font-mono">cyberops-indexeddb</code>).
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Lessons Completed
            </span>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)]">
              {completedCount}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Lessons Started
            </span>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)]">
              {entries.length}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Bookmarks
            </span>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)]">
              {isClient ? bookmarks.length : 0}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Progress JSON
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import Backup</span>
            <input
              type="file"
              accept="application/json"
              onChange={(e) => void handleImport(e)}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              clearAllProgress();
              setStatusMessage('Cleared local IndexedDB progress.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-900 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Progress
          </button>
        </div>

        {statusMessage && (
          <p role="status" className="mt-3 text-xs font-medium text-[var(--accent-primary)]">
            {statusMessage}
          </p>
        )}
      </section>

      {entries.length > 0 && (
        <section className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-2xs">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Recorded Lesson Activity ({entries.length})
          </h2>
          <div className="mt-4 divide-y divide-[var(--border-subtle)]">
            {entries
              .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))
              .map(([lessonId, entry]) => {
                const meta = lessonMap.get(lessonId);
                return (
                  <div
                    key={lessonId}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                  >
                    <div>
                      <Link
                        href={meta ? `/${meta.route}` : '/'}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {meta?.title ?? lessonId}
                      </Link>
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                        {entry.visitedScenes.length} / {meta?.sceneCount ?? 8} scenes viewed
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {entry.quizScore !== undefined && (
                        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                          Quiz {entry.quizScore}/{entry.quizTotal}
                        </span>
                      )}
                      {entry.completed && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
}
