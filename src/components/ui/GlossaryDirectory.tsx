'use client';

import { useMemo, useState } from 'react';
import { BookMarked, Search } from 'lucide-react';
import type { GlossaryEntry } from '@/lib/content/loader';

export function GlossaryDirectory({ entries }: { entries: GlossaryEntry[] }) {
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.short.toLowerCase().includes(q) ||
        e.detail.toLowerCase().includes(q),
    );
  }, [entries, filter]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5">
        <Search className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter glossary terms (e.g. ARP, CIDR, TLS, SIEM)..."
          aria-label="Filter glossary terms"
          className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((entry) => (
          <article
            key={entry.term}
            id={entry.term}
            className="scroll-mt-24 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <BookMarked className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="font-mono text-sm font-bold text-[var(--text-primary)]">
                {entry.term}
              </h2>
              <span className="text-xs font-medium text-[var(--accent-primary)]">
                {entry.short}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {entry.detail}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
