import { MetricCard } from '@/components/isometric/MetricCard';
import type { Metric, MitreTag, SceneType } from '@/lib/schema/lesson';

const BADGE_STYLE_BY_TYPE: Record<SceneType, { label: string; bg: string; text: string }> = {
  concept: {
    label: 'CONCEPT',
    bg: 'var(--badge-concept-bg)',
    text: 'var(--badge-concept-text)',
  },
  attack: {
    label: 'ATTACK',
    bg: 'var(--badge-attack-bg)',
    text: 'var(--badge-attack-text)',
  },
  detect: {
    label: 'DETECT',
    bg: 'var(--badge-detect-bg)',
    text: 'var(--badge-detect-text)',
  },
  defence: {
    label: 'DEFENCE',
    bg: 'var(--badge-defence-bg)',
    text: 'var(--badge-defence-text)',
  },
  recap: {
    label: 'RECAP',
    bg: 'var(--badge-recap-bg)',
    text: 'var(--badge-recap-text)',
  },
};

export interface SceneHeaderProps {
  sceneIndex: number;
  totalScenes: number;
  type: SceneType;
  stageLabel?: string;
  title: string;
  metrics: Metric[];
  mitre?: MitreTag[];
}

export function SceneHeader({
  sceneIndex,
  totalScenes,
  type,
  stageLabel,
  title,
  metrics,
  mitre,
}: SceneHeaderProps) {
  const badge = BADGE_STYLE_BY_TYPE[type];

  return (
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase"
            style={{ backgroundColor: badge.bg, color: badge.text }}
          >
            {badge.label}
          </span>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Scene {sceneIndex + 1} of {totalScenes}
          </span>
          {stageLabel && (
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
              {stageLabel}
            </span>
          )}
        </div>

        <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
          {title}
        </h2>

        {mitre && mitre.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {mitre.map((tag) => (
              <span
                key={`${tag.tactic}-${tag.techniqueId}`}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]"
              >
                <strong className="text-[var(--text-primary)]">{tag.techniqueId}</strong>
                <span>· {tag.techniqueName}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-2 sm:gap-2.5">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            accent={metric.accent}
          />
        ))}
      </div>
    </div>
  );
}
