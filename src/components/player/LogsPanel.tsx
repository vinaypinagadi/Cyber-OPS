'use client';

import { ChevronDown, ChevronUp, ScrollText } from 'lucide-react';
import type { LogEntry } from '@/lib/schema/lesson';

export interface LogsPanelProps {
  logs: LogEntry[];
  open: boolean;
  onToggle: () => void;
}

const SEVERITY_BADGE: Record<LogEntry['severity'], string> = {
  info: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  warn: 'bg-amber-200 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200',
  alert: 'bg-orange-200 text-orange-900 dark:bg-orange-900/60 dark:text-orange-200',
  critical: 'bg-red-200 text-red-900 dark:bg-red-900/60 dark:text-red-200',
};

export function LogsPanel({ logs, open, onToggle }: LogsPanelProps) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
      >
        <span className="inline-flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Telemetry &amp; Security Logs</span>
          <span className="rounded-full bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            {logs.length} {logs.length === 1 ? 'event' : 'events'}
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--code-body-bg)] px-4 py-3">
          {logs.length === 0 ? (
            <p className="font-mono text-xs text-[var(--text-muted)]">
              No telemetry events recorded yet for this step.
            </p>
          ) : (
            <ul className="space-y-2 font-mono text-xs">
              {logs.map((entry, idx) => (
                <li
                  key={`${entry.source}-${idx}`}
                  className="flex flex-wrap items-baseline gap-2 border-b border-[var(--border-subtle)]/50 pb-1.5 last:border-b-0 last:pb-0"
                >
                  {entry.timestamp && (
                    <span className="text-[11px] text-[var(--text-muted)]">{entry.timestamp}</span>
                  )}
                  <span className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-primary)] uppercase">
                    {entry.source}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${SEVERITY_BADGE[entry.severity]}`}
                  >
                    {entry.severity}
                  </span>
                  <span className="min-w-0 flex-1 break-words text-[var(--code-body-text)]">
                    {entry.message}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
