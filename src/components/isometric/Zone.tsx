import { TONE_VARS, type NodeTone } from './geometry';

export interface ZoneProps {
  id?: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: NodeTone;
}

export function Zone({ label, x, y, width, height, tone = 'blue' }: ZoneProps) {
  const palette = TONE_VARS[tone];

  return (
    <g aria-label={`Network zone ${label}`}>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={18}
        fill={palette.top}
        fillOpacity={0.28}
        stroke={palette.stroke}
        strokeOpacity={0.5}
        strokeWidth={1.3}
        strokeDasharray="6 4"
      />
      <g transform={`translate(${x + 12}, ${y + 10})`}>
        <rect
          x={0}
          y={0}
          width={Math.max(96, label.length * 6.6 + 18)}
          height={20}
          rx={10}
          fill="var(--bg-card)"
          stroke={palette.stroke}
          strokeOpacity={0.45}
          strokeWidth={1}
        />
        <text
          x={10}
          y={13.5}
          fontSize="10.5"
          fontWeight="600"
          fill="var(--text-secondary)"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {label}
        </text>
      </g>
    </g>
  );
}
