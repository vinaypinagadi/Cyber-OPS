'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { CodeCard } from '@/components/isometric/CodeCard';
import { getIsoBoxPolygons, type NodeKind, type NodeTone } from '@/components/isometric/geometry';
import { IsoBox, type NodeVisualState } from '@/components/isometric/IsoBox';
import { IsometricStage } from '@/components/isometric/IsometricStage';
import { MetricCard } from '@/components/isometric/MetricCard';
import { Pill } from '@/components/isometric/Pill';
import { ProgressBar } from '@/components/isometric/ProgressBar';

const ALL_KINDS: Array<{ kind: NodeKind; label: string; sub: string }> = [
  { kind: 'user', label: 'User', sub: 'analyst' },
  { kind: 'laptop', label: 'Laptop', sub: 'lab host' },
  { kind: 'server', label: 'Server', sub: '10.10.30.80' },
  { kind: 'firewall', label: 'Firewall', sub: 'filters by rule' },
  { kind: 'router', label: 'Router', sub: 'gateway' },
  { kind: 'switch', label: 'Switch', sub: 'L2 fabric' },
  { kind: 'database', label: 'Database', sub: 'ledger.db' },
  { kind: 'siem', label: 'SIEM', sub: 'alert triage' },
  { kind: 'attacker', label: 'Threat Actor', sub: 'lab simulator' },
  { kind: 'cloud', label: 'Cloud VPC', sub: 'region-east' },
  { kind: 'access-point', label: 'Access Point', sub: 'lab-wifi' },
];

const ALL_TONES: Array<{ tone: NodeTone; desc: string }> = [
  { tone: 'beige', desc: 'Apps & clients' },
  { tone: 'green', desc: 'Core services' },
  { tone: 'pink', desc: 'Data & budgets' },
  { tone: 'blue', desc: 'Network gear' },
  { tone: 'threat', desc: 'Threat / alert' },
  { tone: 'teal', desc: 'Defender tools' },
];

const ALL_STATES: Array<{ state: NodeVisualState; title: string }> = [
  { state: 'idle', title: 'Idle' },
  { state: 'highlighted', title: 'Highlighted' },
  { state: 'alert', title: 'Alert' },
  { state: 'blocked', title: 'Blocked' },
];

export default function DesignSystemPage() {
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [progress, setProgress] = useState(0.15);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    let frameId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((prev) => {
        const next = prev + dt * 0.28;
        return next > 1 ? 0 : next;
      });
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [playing, reducedMotion]);

  const demoNodes = [
    {
      id: 'tester',
      kind: 'laptop' as const,
      label: 'Tester',
      sub: '192.168.56.15',
      x: 135,
      y: 260,
      state: 'highlighted' as const,
    },
    {
      id: 'fw',
      kind: 'firewall' as const,
      label: 'Firewall',
      sub: 'filters by rule',
      x: 385,
      y: 205,
      state: 'idle' as const,
      progress: { label: 'firewall rules hit', value: 40, max: 100 },
    },
    {
      id: 'srv',
      kind: 'server' as const,
      label: 'Orbit Portal',
      sub: '10.10.30.80',
      x: 660,
      y: 205,
      state: 'idle' as const,
    },
    {
      id: 'siem',
      kind: 'siem' as const,
      label: 'SIEM',
      sub: 'log collector',
      x: 560,
      y: 350,
      state: 'alert' as const,
    },
  ];

  const a1 = getIsoBoxPolygons(135, 260).anchorCenter;
  const a2 = getIsoBoxPolygons(385, 205).anchorCenter;
  const a3 = getIsoBoxPolygons(660, 205).anchorCenter;
  const a4 = getIsoBoxPolygons(560, 350).anchorCenter;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Phase 1 · Isometric Component Library
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            CyberOPS Visual Design System
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Storybook showcase of every reusable isometric SVG primitive, badge, metric card, code
            callout, and dark/reduced-motion state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition-colors hover:bg-[var(--bg-elevated)]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause Demo Flow' : 'Play Demo Flow'}
          </button>
          <button
            type="button"
            onClick={() => setReducedMotion((r) => !r)}
            aria-pressed={reducedMotion}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              reducedMotion
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            Reduced Motion: {reducedMotion ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Live Lesson Card Frame Preview */}
      <section className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: 'var(--badge-concept-bg)',
                  color: 'var(--badge-concept-text)',
                }}
              >
                CONCEPT
              </span>
              <span className="text-xs font-semibold text-[var(--text-muted)]">Scene 2 of 8</span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-[var(--text-primary)]">
              Live Stage Composition Preview
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <MetricCard label="OPEN PORTS" value="3" />
            <MetricCard label="RISK SCORE" value="72" accent="alert" />
            <MetricCard label="ALERTS" value="14" />
          </div>
        </div>

        <IsometricStage
          reducedMotion={reducedMotion}
          zones={[
            {
              id: 'lab-zone',
              label: 'Orbit Bank Lab · 192.168.56.0/24',
              x: 36,
              y: 128,
              width: 245,
              height: 270,
              tone: 'beige',
            },
            {
              id: 'dmz-zone',
              label: 'Protected DMZ · 10.10.30.0/24',
              x: 306,
              y: 112,
              width: 458,
              height: 332,
              tone: 'teal',
            },
          ]}
          nodes={demoNodes}
          edges={[
            { from: 'tester', to: 'fw', active: true },
            { from: 'fw', to: 'srv', active: true },
            { from: 'fw', to: 'siem', dashed: true, label: 'syslog' },
          ]}
          flows={[
            {
              id: 'syn-flow',
              points: [a1, a2, a3],
              progress,
              pill: 'SYN',
              tone: 'blue',
            },
            {
              id: 'alert-flow',
              points: [a2, a4],
              progress: (progress + 0.45) % 1,
              pill: 'alert',
              tone: 'threat',
            },
          ]}
          codeCards={[
            {
              id: 'cmd-preview',
              header: 'MESSAGES[]',
              text: 'nmap -sS -p 22,80,443 10.10.30.80\n# 3 ports scanned in Orbit Bank lab',
              x: 36,
              y: 14,
            },
          ]}
        />
      </section>

      {/* Scene Type Badges & Pills */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Scene Type Badges</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Every scene uses one of five high-contrast semantic badges.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {(
              [
                ['CONCEPT', 'var(--badge-concept-bg)', 'var(--badge-concept-text)'],
                ['ATTACK', 'var(--badge-attack-bg)', 'var(--badge-attack-text)'],
                ['DETECT', 'var(--badge-detect-bg)', 'var(--badge-detect-text)'],
                ['DEFENCE', 'var(--badge-defence-bg)', 'var(--badge-defence-text)'],
                ['RECAP', 'var(--badge-recap-bg)', 'var(--badge-recap-text)'],
              ] as const
            ).map(([label, bg, color]) => (
              <span
                key={label}
                className="rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase"
                style={{ backgroundColor: bg, color }}
              >
                {label}
              </span>
            ))}
          </div>

          <h3 className="mt-6 text-sm font-bold text-[var(--text-primary)]">
            Flow Pill Labels (&lt;Pill /&gt;)
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill label="SYN" tone="blue" />
            <Pill label="SYN-ACK" tone="green" />
            <Pill label="login" tone="beige" />
            <Pill label="alert" tone="threat" />
            <Pill label="blocked" tone="threat" />
            <Pill label="telemetry" tone="teal" />
            <Pill label="query" tone="pink" />
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Callouts &amp; Progress (&lt;CodeCard /&gt;, &lt;ProgressBar /&gt;)
          </h2>
          <div className="mt-4 space-y-4">
            <CodeCard header="COMMAND" text="nmap -sn 192.168.56.0/24" />
            <CodeCard
              header="SIEM ALERT"
              tone="alert"
              text="IDS: Potential port sweep detected from 192.168.56.15 -> 10.10.30.80"
            />
            <ProgressBar label="Firewall rules evaluated" value={68} tone="teal" />
          </div>
        </section>
      </div>

      {/* All 11 Isometric Node Kinds */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Isometric Components (&lt;IsoBox /&gt; — 11 Kinds)
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Default pastel palettes mapped cleanly by infrastructure role.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {ALL_KINDS.map((item) => (
            <div
              key={item.kind}
              className="flex flex-col items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2"
            >
              <svg viewBox="0 0 130 130" className="h-28 w-28">
                <IsoBox kind={item.kind} label={item.label} sub={item.sub} x={65} y={50} />
              </svg>
            </div>
          ))}
        </div>
      </section>

      {/* Node Palettes & Visual States */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">6 Semantic Color Tones</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ALL_TONES.map((item) => (
              <div
                key={item.tone}
                className="flex flex-col items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2"
              >
                <svg viewBox="0 0 130 130" className="h-28 w-28">
                  <IsoBox
                    kind="server"
                    tone={item.tone}
                    label={item.tone}
                    sub={item.desc}
                    x={65}
                    y={50}
                  />
                </svg>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Node Timeline States</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {ALL_STATES.map((item) => (
              <div
                key={item.state}
                className="flex flex-col items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2"
              >
                <svg viewBox="0 0 130 130" className="h-28 w-28">
                  <IsoBox
                    kind="firewall"
                    label={item.title}
                    sub={`state="${item.state}"`}
                    state={item.state}
                    x={65}
                    y={50}
                  />
                </svg>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
