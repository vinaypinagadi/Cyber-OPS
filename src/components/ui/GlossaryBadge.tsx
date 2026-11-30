'use client';

import { useState } from 'react';
import { BookMarked, X } from 'lucide-react';
import type { GlossaryEntry } from '@/lib/content/loader';

export function GlossaryBadge({ term, entry }: { term: string; entry?: GlossaryEntry }) {
  const [open, setOpen] = useState(false);

  if (!entry) {
    return (
      <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--text-secondary)]">
        {term}
      </span>
    );
  }

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-soft)]"
      >
        <BookMarked className="h-3 w-3" aria-hidden="true" />
        {entry.term}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`Definition of ${entry.term}`}
          className="absolute bottom-full left-0 z-30 mb-2 w-72 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-3.5 text-left shadow-lg"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs font-bold text-[var(--text-primary)]">{entry.term}</p>
              <p className="text-[11px] font-medium text-[var(--accent-primary)]">{entry.short}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={`Close ${entry.term} definition`}
              className="rounded p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {entry.detail}
          </p>
        </div>
      )}
    </div>
  );
}
