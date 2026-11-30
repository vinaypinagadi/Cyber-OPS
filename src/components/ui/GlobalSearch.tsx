'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, FileCode2, Search, Terminal, X } from 'lucide-react';
import type { SearchDocumentRecord } from '@/lib/search/index';

const KIND_BADGE: Record<SearchDocumentRecord['kind'], { label: string; icon: typeof BookOpen }> = {
  lesson: { label: 'Lesson', icon: BookOpen },
  cheatsheet: { label: 'Cheat Sheet', icon: FileCode2 },
  command: { label: 'Command', icon: Terminal },
  glossary: { label: 'Glossary', icon: BookOpen },
};

const QUICK_TERMS = ['nmap', 'SYN', 'DNS', 'CIA', 'wireshark', 'ARP'];

export function GlobalSearchTrigger() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchDocumentRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : { results: [] }))
        .then((data: { results: SearchDocumentRecord[] }) => {
          setResults(data.results ?? []);
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
        });
    }, 100);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const displayedResults = query.trim() ? results : [];

  const navigateTo = (route: string) => {
    setOpen(false);
    setQuery('');
    router.push(route);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search lessons, glossary, and commands"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
      >
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] md:inline">
          Ctrl+K
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global CyberOPS Search"
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-16 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons, glossary terms, or commands (e.g. nmap, SYN, DNS)..."
                aria-label="Search query"
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!query.trim() ? (
                <div className="space-y-3 p-2">
                  <p className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                    Try searching
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : loading && displayedResults.length === 0 ? (
                <p className="p-4 text-center text-xs text-[var(--text-muted)]">
                  Searching local index...
                </p>
              ) : displayedResults.length === 0 ? (
                <p className="p-4 text-center text-xs text-[var(--text-muted)]">
                  No local matches found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {displayedResults.map((hit) => {
                    const meta = KIND_BADGE[hit.kind];
                    const Icon = meta.icon;
                    return (
                      <li key={hit.id}>
                        <button
                          type="button"
                          onClick={() => navigateTo(hit.route)}
                          className="flex w-full items-start gap-3 rounded-xl border border-transparent p-2.5 text-left transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                        >
                          <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate font-mono text-xs font-bold text-[var(--text-primary)]">
                                {hit.title}
                              </span>
                              <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] uppercase">
                                {meta.label}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                              {hit.subtitle}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                              {hit.body}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
