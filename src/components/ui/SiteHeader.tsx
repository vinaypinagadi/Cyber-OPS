'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Database, ShieldCheck } from 'lucide-react';
import { GlobalSearchTrigger } from './GlobalSearch';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-4">
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[var(--text-primary)]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>CyberOPS</span>
          </Link>

          <span className="h-5 w-px bg-[var(--border-subtle)]" aria-hidden="true" />

          <div className="inline-flex items-center gap-1.5" aria-label="Powered by Beyond Binary">
            <span className="hidden font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase sm:inline">
              Powered by
            </span>
            <span className="inline-flex h-8 w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-black shadow-2xs">
              <Image
                src="/images/beyond-binary-logo.jpg"
                alt="Beyond Binary"
                width={1024}
                height={531}
                priority
                className="h-full w-full scale-[1.22] object-contain"
              />
            </span>
          </div>
        </div>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Link
            href="/"
            className="rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:px-2.5 sm:text-sm"
          >
            Modules
          </Link>
          <Link
            href="/cheatsheets"
            className="rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:px-2.5 sm:text-sm"
          >
            Cheat Sheets
          </Link>
          <Link
            href="/glossary"
            className="hidden rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:inline-flex sm:px-2.5 sm:text-sm"
          >
            Glossary
          </Link>
          <Link
            href="/design"
            className="hidden rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] md:inline-flex md:px-2.5 md:text-sm"
          >
            Design
          </Link>
          <Link
            href="/legal"
            className="rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:px-2.5 sm:text-sm"
          >
            Legal
          </Link>

          <Link
            href="/readme"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2 py-1.5 text-xs font-semibold text-cyan-400 transition-all hover:bg-cyan-500/20 sm:px-2.5 sm:text-sm"
            title="Interactive Auto-Playing Animated Tour & README"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>Tour</span>
          </Link>

          <GlobalSearchTrigger />

          <Link
            href="/progress"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
          >
            <Database className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Progress</span>
          </Link>

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
