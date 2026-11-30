'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FileCode2, Search } from 'lucide-react';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import type { CheatSheet } from '@/lib/schema/cheatsheet';

export function CheatSheetLibrary({ sheets }: { sheets: CheatSheet[] }) {
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    sheets.forEach((s) => s.tags.forEach((t) => set.add(t)));
    return ['all', ...Array.from(set).sort()];
  }, [sheets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sheets.filter((sheet) => {
      if (selectedTag !== 'all' && !sheet.tags.includes(selectedTag)) return false;
      if (!q) return true;
      const inMeta =
        sheet.title.toLowerCase().includes(q) ||
        sheet.summary.toLowerCase().includes(q) ||
        sheet.tags.some((t) => t.toLowerCase().includes(q));
      const inCmds = sheet.groups.some((g) =>
        g.commands.some(
          (c) => c.cmd.toLowerCase().includes(q) || c.explain.toLowerCase().includes(q),
        ),
      );
      return inMeta || inCmds;
    });
  }, [sheets, query, selectedTag]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cheat sheets or commands (e.g. nmap -sn, dns, sha256sum)..."
            aria-label="Search cheat sheets"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by tag">
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full border px-3 py-1 font-mono text-xs font-semibold capitalize transition-colors ${
                selectedTag === tag
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((sheet) => {
          const commandCount = sheet.groups.reduce((sum, g) => sum + g.commands.length, 0);
          return (
            <article
              key={sheet.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xs transition-all hover:border-[var(--accent-primary)]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                    <FileCode2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <BookmarkButton itemType="cheatsheet" itemId={sheet.id} label={sheet.title} />
                </div>

                <h2 className="mt-3 text-base font-bold text-[var(--text-primary)]">
                  <Link
                    href={`/cheatsheets/${sheet.id}`}
                    className="hover:text-[var(--accent-primary)]"
                  >
                    {sheet.title}
                  </Link>
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {sheet.summary}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {sheet.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {commandCount} commands · {sheet.groups.length} groups
                </span>
                <Link
                  href={`/cheatsheets/${sheet.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
