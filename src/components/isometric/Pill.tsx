import { TONE_VARS, type NodeTone } from './geometry';

export type PillTone = NodeTone | 'neutral';

export interface PillProps {
  label: string;
  tone?: PillTone;
  variant?: 'svg' | 'html';
  x?: number;
  y?: number;
}

function resolvePillColors(tone: PillTone) {
  if (tone === 'neutral') {
    return {
      bg: 'var(--bg-card)',
      border: 'var(--border-strong)',
      text: 'var(--text-primary)',
    };
  }
  const v = TONE_VARS[tone];
  return {
    bg: v.pillBg,
    border: v.stroke,
    text: v.pillText,
  };
}

export function Pill({ label, tone = 'blue', variant = 'html', x = 0, y = 0 }: PillProps) {
  const colors = resolvePillColors(tone);

  if (variant === 'svg') {
    const width = Math.max(44, label.length * 6.8 + 18);
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect
          x={-width / 2}
          y={-11}
          width={width}
          height={21}
          rx={10.5}
          fill={colors.bg}
          stroke={colors.border}
          strokeWidth={1.3}
        />
        <text
          x={0}
          y={3}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill={colors.text}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {label}
        </text>
      </g>
    );
  }

  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold shadow-2xs"
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border,
        color: colors.text,
      }}
    >
      {label}
    </span>
  );
}
