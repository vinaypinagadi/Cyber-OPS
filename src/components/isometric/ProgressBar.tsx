import { TONE_VARS, type NodeTone } from './geometry';

export interface ProgressBarProps {
  label: string;
  value: number;
  max?: number;
  tone?: NodeTone;
  variant?: 'html' | 'svg';
  x?: number;
  y?: number;
  width?: number;
}

export function ProgressBar({
  label,
  value,
  max = 100,
  tone = 'teal',
  variant = 'html',
  x = 0,
  y = 0,
  width = 120,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, max)) * 100)));
  const palette = TONE_VARS[tone];

  if (variant === 'svg') {
    const fillWidth = Math.max(0, (width * pct) / 100);
    return (
      <g transform={`translate(${x}, ${y})`} aria-label={`${label} ${pct}%`}>
        <text
          x={width / 2}
          y={0}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="var(--text-secondary)"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          {label}: {pct}%
        </text>
        <rect
          x={0}
          y={5}
          width={width}
          height={6}
          rx={3}
          fill="var(--bg-elevated)"
          stroke="var(--border-subtle)"
          strokeWidth={0.8}
        />
        <rect x={0} y={5} width={fillWidth} height={6} rx={3} fill={palette.stroke} />
      </g>
    );
  }

  return (
    <div className="w-full space-y-1">
      <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
        <span>{label}</span>
        <span className="font-mono font-semibold text-[var(--text-primary)]">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: palette.stroke }}
        />
      </div>
    </div>
  );
}
