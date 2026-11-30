'use client';

import { Shield, Terminal } from 'lucide-react';
import type { PlayerViewMode } from '@/lib/engine/timeline';

export function ViewToggle({
  viewMode,
  onChange,
}: {
  viewMode: PlayerViewMode;
  onChange: (mode: PlayerViewMode) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Perspective view mode"
      className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === 'attacker'}
        onClick={() => onChange('attacker')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
          viewMode === 'attacker'
            ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
        Attacker / Tester View
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === 'defender'}
        onClick={() => onChange('defender')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
          viewMode === 'defender'
            ? 'bg-[var(--bg-card)] text-emerald-700 shadow-2xs dark:text-emerald-300'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Shield className="h-3.5 w-3.5" aria-hidden="true" />
        Defender View
      </button>
    </div>
  );
}
