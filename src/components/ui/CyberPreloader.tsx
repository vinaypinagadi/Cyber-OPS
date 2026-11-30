'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

const BINARY_COLUMNS = [
  '101011001010010110101001',
  '010110100101101001011010',
  '101001101010110010100101',
  '110010101001010110101010',
  '010101101010010110100101',
  '101010011010101001011010',
  '001010101101010010101011',
  '101001011010110010100101',
  '010110101010010110101001',
  '101011000101101010100110',
  '010100101010110101011010',
  '101010100101011010101001',
  '110101001010101100101010',
  '010110100101101010100101',
  '101001101010010110101100',
  '010110101010100101011010',
];

const EQ_BARS = [
  { delay: '0ms', base: 48 },
  { delay: '90ms', base: 82 },
  { delay: '180ms', base: 60 },
  { delay: '270ms', base: 94 },
  { delay: '140ms', base: 70 },
  { delay: '320ms', base: 86 },
  { delay: '60ms', base: 54 },
  { delay: '210ms', base: 90 },
  { delay: '110ms', base: 66 },
  { delay: '250ms', base: 78 },
  { delay: '40ms', base: 58 },
  { delay: '170ms', base: 88 },
];

const TELEMETRY_FRAMES = [
  {
    code: '1010 0001',
    label: 'Mounting IndexedDB local progress (No Login)',
    bits: '1010 · 0001 · 1100',
  },
  {
    code: '1010 0110',
    label: 'Loading 14 Modules & 106 Isometric Scenarios',
    bits: '1010 · 0110 · 1010',
  },
  {
    code: '0101 1010',
    label: 'Indexing 31 Cheat Sheets & 478 Glossary Terms',
    bits: '0101 · 1010 · 0110',
  },
  {
    code: '1010 1111',
    label: 'Orbit Bank Classroom Lab Ready',
    bits: '1010 · 1111 · 1010',
  },
];

export function CyberPreloader() {
  const [phase, setPhase] = useState<'active' | 'fading' | 'done'>('active');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const activeDurationMs = 2200;
    const totalDurationMs = 2500;

    const ticker = setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / activeDurationMs) * 100));
      setProgress(pct);
    }, 45);

    const fadeTimer = setTimeout(() => {
      setProgress(100);
      setPhase('fading');
    }, activeDurationMs);

    const doneTimer = setTimeout(() => {
      setPhase('done');
    }, totalDurationMs);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPhase('done');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearInterval(ticker);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  if (phase === 'done') return null;

  const frameIdx = Math.min(
    TELEMETRY_FRAMES.length - 1,
    Math.floor((progress / 100) * TELEMETRY_FRAMES.length),
  );
  const currentFrame = TELEMETRY_FRAMES[frameIdx];

  return (
    <div
      data-testid="cyber-preloader"
      role="status"
      aria-live="polite"
      aria-label="CyberOPS interactive course analytic preloader"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[var(--bg-canvas)] px-4 text-[var(--text-primary)] transition-opacity duration-300 print:hidden ${
        phase === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Architectural isometric stage grid matching CyberOPS lesson canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--accent-primary) 12%, transparent), transparent 68%), linear-gradient(var(--stage-grid) 1px, transparent 1px), linear-gradient(90deg, var(--stage-grid) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 36px 36px, 36px 36px',
        }}
      />

      {/* Animated 1010 Binary Matrix Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid grid-cols-8 gap-2 overflow-hidden opacity-[0.16] sm:grid-cols-16"
      >
        {BINARY_COLUMNS.map((bits, colIdx) => (
          <div
            key={`col-${colIdx}`}
            className="animate-cyber-fall flex flex-col items-center font-mono text-[11px] leading-5 tracking-widest select-none"
            style={{
              animationDelay: `${-(colIdx * 170) % 2400}ms`,
              color: colIdx % 2 === 0 ? 'var(--accent-primary)' : 'var(--text-muted)',
            }}
          >
            {bits.split('').map((bit, bIdx) => (
              <span
                key={`b-${colIdx}-${bIdx}`}
                className={bIdx % 4 === 0 ? 'font-bold' : 'opacity-70'}
              >
                {bit}
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Horizontal Packet-Trace Scanline */}
      <div
        aria-hidden="true"
        className="animate-cyber-scan pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-[var(--accent-primary)]/15 to-transparent"
      />

      {/* Center CyberOPS Analytic Card */}
      <div className="relative z-10 w-full max-w-xl rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 p-6 shadow-xl backdrop-blur-md sm:p-8">
        {/* Top Lab Telemetry Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
            ORBIT BANK LAB · 10.10.X.X
          </span>
          <span className="font-semibold text-[var(--accent-primary)]">
            1010 TELEMETRY [{progress.toString().padStart(3, '0')}%]
          </span>
        </div>

        {/* CyberOPS Identity Centerpiece */}
        <div className="my-5 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-3 shadow-2xs">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="text-left">
              <p className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                CyberOPS
              </p>
              <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--accent-primary)] uppercase">
                Interactive Cybersecurity Course
              </p>
            </div>
          </div>

          <p className="mt-4 font-mono text-xs font-semibold text-[var(--text-primary)]">
            <span className="text-[var(--accent-primary)]">{currentFrame.code}</span> ·{' '}
            {currentFrame.label}
          </p>
        </div>

        {/* Site Curriculum Metrics + 1010 Signal Analyzer */}
        <div className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 sm:grid-cols-[1.25fr_1fr]">
          <div className="flex flex-col justify-between gap-3">
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">CURRICULUM</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  14 Modules · 106 Lessons
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">REFERENCES</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  31 Sheets · 478 Terms
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">PROGRESS DB</span>
                <span className="font-semibold text-[var(--accent-primary)]">
                  IndexedDB (No Login)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-md bg-[var(--badge-concept-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--badge-concept-text)]">
                Concept
              </span>
              <span className="rounded-md bg-[var(--badge-attack-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--badge-attack-text)]">
                Attack
              </span>
              <span className="rounded-md bg-[var(--badge-detect-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--badge-detect-text)]">
                Detect
              </span>
              <span className="rounded-md bg-[var(--badge-defence-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--badge-defence-text)]">
                Defence
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="font-semibold text-[var(--text-muted)]">1010 PACKET BUS</span>
              <span className="text-[var(--accent-primary)]">{currentFrame.bits}</span>
            </div>
            <div aria-hidden="true" className="mt-2 flex h-11 items-end justify-between gap-1">
              {EQ_BARS.map((bar, idx) => (
                <span
                  key={`eq-${idx}`}
                  className="animate-cyber-eq w-full rounded-t bg-[var(--accent-primary)]/85"
                  style={{
                    height: `${bar.base}%`,
                    animationDelay: bar.delay,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Progress Bar, Powered-by Credit & Skip Action */}
        <div className="mt-4 space-y-2.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
            <span>Powered by Beyond Binary · Authorised Lab Only</span>
            <button
              type="button"
              onClick={() => setPhase('done')}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
            >
              Skip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
