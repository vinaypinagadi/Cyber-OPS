import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, FileCode2, Layers } from 'lucide-react';
import { LessonCatalog } from '@/components/ui/LessonCatalog';
import {
  getAllCheatSheets,
  getAllModules,
  getLessonsByModule,
  getModuleBySlug,
} from '@/lib/content/loader';

export function generateStaticParams() {
  return getAllModules().map((mod) => ({ module: mod.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string }>;
}): Promise<Metadata> {
  const { module } = await params;
  const mod = getModuleBySlug(module);
  if (!mod) return { title: 'Module Not Found' };
  return {
    title: `Module ${mod.order}: ${mod.title}`,
    description: mod.summary,
  };
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const mod = getModuleBySlug(module);
  if (!mod) {
    notFound();
  }

  const lessons = getLessonsByModule(mod.slug).map((lesson) => ({
    id: lesson.id,
    route: lesson.route,
    module: lesson.module,
    title: lesson.title,
    description: lesson.description,
    level: lesson.level,
    scenario: lesson.scenario,
    sceneCount: lesson.scenes.length,
    estimatedMinutes: lesson.estimatedMinutes,
  }));

  const relatedCheatSheets = getAllCheatSheets().filter(
    (sheet) => sheet.module === mod.slug || sheet.tags.includes(mod.slug),
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to 14-Module Map
        </Link>
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-bold text-[var(--accent-primary)]">
          Module {mod.order} of 14
        </span>
      </div>

      <section className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {mod.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {mod.summary}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-right">
            <span className="block text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Module Progress
            </span>
            <span className="font-mono text-base font-bold text-[var(--text-primary)]">
              {lessons.length} / {mod.plannedLessons} lessons authored
            </span>
          </div>
        </div>

        {relatedCheatSheets.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Cheat Sheets:</span>
            {relatedCheatSheets.map((sheet) => (
              <Link
                key={sheet.id}
                href={`/cheatsheets/${sheet.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
              >
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                {sheet.title}
              </Link>
            ))}
          </div>
        )}
      </section>

      {lessons.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Available Interactive Lessons ({lessons.length})
          </h2>
          <LessonCatalog lessons={lessons} />
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)] p-6 text-center">
          <Layers className="mx-auto h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />
          <h2 className="mt-2 text-base font-bold text-[var(--text-primary)]">
            Module Lessons Scheduled in Phase 5
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            This module&apos;s interactive JSON lessons will be authored during the Phase 5 content
            pipeline.
          </p>
        </section>
      )}

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Full Module Syllabus ({mod.plannedLessons} Topics)
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {mod.topics.map((topic, idx) => (
            <li
              key={topic}
              className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)]"
            >
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <span>
                <strong className="font-mono text-[var(--text-primary)]">{idx + 1}.</strong> {topic}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
