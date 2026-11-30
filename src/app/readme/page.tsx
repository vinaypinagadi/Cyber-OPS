import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Play, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Interactive Animated README & Curriculum Tour',
  description:
    'Auto-playing, interactive topic-by-topic animated README for CyberOPS. Step through all 14 modules with voice captions, terminal telemetry, and isometric visuals.',
};

export default function ReadmePage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-65px)] bg-[var(--bg-card)]">
      {/* Top Banner Navigation */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 py-2.5 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>

          <span className="hidden h-4 w-px bg-[var(--border-subtle)] sm:inline-block" />

          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-bold tracking-tight text-[var(--text-primary)] sm:text-sm">
              CyberOPS Animated Tour &amp; Curriculum README
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              Auto-Play Ready
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/readme.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            title="Open in Dedicated Standalone Window"
          >
            <ExternalLink className="h-3 w-3" />
            <span className="hidden sm:inline">Open Standalone</span>
          </a>
        </div>
      </div>

      {/* Embedded High-Performance Interactive Player */}
      <div className="relative flex-1 w-full bg-[#060913]">
        <iframe
          src="/readme.html"
          title="CyberOPS Animated Interactive README"
          className="h-[calc(100vh-125px)] w-full border-0"
          allow="autoplay; fullscreen; clipboard-write"
        />
      </div>
    </div>
  );
}
