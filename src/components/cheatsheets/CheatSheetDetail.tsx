'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Eye,
  ExternalLink,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import type { CheatSheet } from '@/lib/schema/cheatsheet';

function CopyCommandButton({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback ignored if clipboard permissions restricted
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={`Copy command: ${command}`}
      className="no-print inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

export function CheatSheetDetail({
  sheet,
  relatedLessons,
}: {
  sheet: CheatSheet;
  relatedLessons: Array<{ id: string; title: string; route: string }>;
}) {
  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/cheatsheets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Cheat Sheets
        </Link>

        <div className="flex items-center gap-2">
          <BookmarkButton itemType="cheatsheet" itemId={sheet.id} label={sheet.title} />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Header Card */}
      <section className="print-card rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {sheet.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent-primary)]"
              >
                #{tag}
              </span>
            ))}
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Reviewed {sheet.lastReviewed}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {sheet.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{sheet.summary}</p>
        {sheet.whenToUse && (
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">When to use:</strong> {sheet.whenToUse}
          </p>
        )}

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
          <p>
            <strong>Authorised lab warning:</strong> {sheet.labWarning}
          </p>
        </div>
      </section>

      {/* Command Groups */}
      <div className="space-y-5">
        {sheet.groups.map((group) => (
          <section
            key={group.name}
            className="print-card rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xs sm:p-6"
          >
            <h2 className="text-base font-bold text-[var(--text-primary)]">{group.name}</h2>
            <div className="mt-3 space-y-3">
              {group.commands.map((item) => (
                <div
                  key={item.cmd}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-xs font-bold break-all text-[var(--text-primary)] sm:text-sm">
                      {item.cmd}
                    </code>
                    <CopyCommandButton command={item.cmd} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.explain}
                  </p>

                  {item.output && (
                    <pre className="mt-2.5 overflow-x-auto rounded-lg border border-[var(--code-header-border)] bg-[var(--code-body-bg)] px-3 py-2 font-mono text-[11px] text-[var(--code-body-text)]">
                      <code>{item.output}</code>
                    </pre>
                  )}

                  {item.defenderSees && (
                    <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-teal-50/80 px-3 py-2 text-xs text-teal-950 dark:bg-teal-950/40 dark:text-teal-100">
                      <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-300" />
                      <span>
                        <strong>What defenders see:</strong> {item.defenderSees}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Common Mistakes & Defences */}
      <div className="grid gap-5 md:grid-cols-2">
        {sheet.commonMistakes.length > 0 && (
          <section className="print-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Common Mistakes</h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              {sheet.commonMistakes.map((mistake) => (
                <li key={mistake}>{mistake}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="print-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Defensive Controls &amp; Hardening
          </h2>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            {sheet.defence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Related Lessons & Sources */}
      <section className="print-card space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
        {relatedLessons.length > 0 && (
          <div>
            <h2 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Related Animated Lessons
            </h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {relatedLessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  href={`/${lesson.route}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
                >
                  {lesson.title}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
            Authoritative Sources
          </h2>
          <ul className="mt-1.5 flex flex-wrap gap-3">
            {sheet.sources.map((src) => (
              <li key={src}>
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] underline underline-offset-2"
                >
                  <span>{src}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
