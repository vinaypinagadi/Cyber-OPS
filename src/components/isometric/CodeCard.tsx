import { Terminal } from 'lucide-react';

export interface CodeCardProps {
  header?: string;
  text: string;
  tone?: 'default' | 'alert' | 'defence';
  className?: string;
}

export function CodeCard({
  header = 'MESSAGES[]',
  text,
  tone = 'default',
  className = '',
}: CodeCardProps) {
  const borderClass =
    tone === 'alert'
      ? 'border-red-400/70'
      : tone === 'defence'
        ? 'border-emerald-500/60'
        : 'border-[var(--code-header-border)]';

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-[var(--code-body-bg)] shadow-md ${borderClass} ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--code-header-border)] bg-[var(--code-header-bg)] px-3 py-1.5">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wide text-[var(--code-header-text)] uppercase">
          <Terminal className="h-3 w-3 shrink-0" aria-hidden="true" />
          {header}
        </span>
      </div>
      <pre className="overflow-x-auto px-3 py-2 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[var(--code-body-text)]">
        <code>{text}</code>
      </pre>
    </div>
  );
}
