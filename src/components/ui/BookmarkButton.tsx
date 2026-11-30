'use client';

import { Bookmark } from 'lucide-react';
import { useIsClient } from '@/components/safety/AuthorisedNotice';
import { usePlayerStore } from '@/lib/store/playerStore';

export function BookmarkButton({
  itemType,
  itemId,
  label,
}: {
  itemType: 'lesson' | 'cheatsheet';
  itemId: string;
  label?: string;
}) {
  const isClient = useIsClient();
  const bookmarks = usePlayerStore((s) => s.bookmarks);
  const toggleBookmark = usePlayerStore((s) => s.toggleBookmark);

  const active = isClient && bookmarks.some((b) => b.itemType === itemType && b.itemId === itemId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleBookmark(itemType, itemId);
      }}
      aria-pressed={active}
      aria-label={active ? `Remove bookmark for ${label ?? itemId}` : `Bookmark ${label ?? itemId}`}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600/70 dark:bg-amber-950/50 dark:text-amber-200'
          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
      }`}
    >
      <Bookmark className={`h-3.5 w-3.5 ${active ? 'fill-current' : ''}`} aria-hidden="true" />
      <span>{active ? 'Bookmarked' : 'Bookmark'}</span>
    </button>
  );
}
