'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { usePlayerStore } from '@/lib/store/playerStore';

function emptySubscribe() {
  return () => {};
}

export function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function AuthorisedNotice({ showBanner }: { showBanner: boolean }) {
  const isClient = useIsClient();
  const hasHydrated = usePlayerStore((s) => s.hasHydrated);
  const accepted = usePlayerStore((s) => s.authorisedNoticeAccepted);
  const accept = usePlayerStore((s) => s.acceptAuthorisedNotice);

  // Wait until async IndexedDB hydration finishes before showing first-visit modal
  const showModal = isClient && hasHydrated && showBanner && !accepted;

  return (
    <>
      {showBanner && (
        <div
          role="note"
          aria-label="Authorised testing notice"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:mt-0 dark:text-amber-300" />
            <p className="leading-relaxed">
              <strong>Authorised testing only:</strong> Practice solely on systems you own or have
              written permission to test inside isolated labs (VirtualBox/VMware host-only network,
              Metasploitable, DVWA, OWASP Juice Shop, or your own Wi-Fi router).
            </p>
          </div>
          <Link
            href="/legal"
            className="shrink-0 font-semibold underline decoration-amber-600/60 underline-offset-2 hover:opacity-80"
          >
            Code of Conduct
          </Link>
        </div>
      )}

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="authorised-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xl">
            <div className="flex items-center gap-2.5 text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2
                id="authorised-modal-title"
                className="text-lg font-bold text-[var(--text-primary)]"
              >
                Authorised Lab Testing Notice
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              CyberOPS teaches defensive security and how tools work inside fictional{' '}
              <strong>Orbit Bank</strong> lab networks (
              <code className="font-mono">192.168.56.0/24</code>
              ). Only test systems you own or have written permission to test using isolated labs
              such as VirtualBox/VMware host-only networks, DVWA, Metasploitable, OWASP Juice Shop,
              or your own Wi-Fi router.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/legal"
                className="text-xs font-semibold text-[var(--accent-primary)] underline underline-offset-2"
              >
                Read Ethics &amp; Legal Policy
              </Link>
              <button
                type="button"
                onClick={accept}
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
              >
                I Understand — Enter Lab
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
