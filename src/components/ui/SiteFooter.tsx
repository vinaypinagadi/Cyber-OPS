import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/70 py-6 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center sm:px-6">
        <p className="text-xs font-semibold text-[var(--text-primary)]">
          CyberOPS — Local-First Interactive Cybersecurity Curriculum
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          14 Modules · 106 Lessons · 31 Cheat Sheets · IndexedDB Progress ·{' '}
          <Link
            href="/legal"
            className="underline underline-offset-2 hover:text-[var(--text-primary)]"
          >
            Authorised Lab Policy
          </Link>
        </p>
      </div>
    </footer>
  );
}
