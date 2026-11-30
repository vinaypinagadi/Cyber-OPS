import type { Point2D } from './geometry';

export interface ConnectorProps {
  from: Point2D;
  to: Point2D;
  dashed?: boolean;
  active?: boolean;
  blocked?: boolean;
  label?: string;
}

export function Connector({
  from,
  to,
  dashed = false,
  active = false,
  blocked = false,
  label,
}: ConnectorProps) {
  const isNearVertical = Math.abs(to.x - from.x) < 42;
  const midX = (from.x + to.x) / 2 + (isNearVertical ? 32 : 0);
  const midY = (from.y + to.y) / 2 + (isNearVertical ? 6 : -10);

  const stroke = blocked
    ? '#dc2626'
    : active
      ? 'var(--connector-active)'
      : 'var(--connector-stroke)';

  return (
    <g>
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={stroke}
        strokeWidth={active ? 2.2 : 1.5}
        strokeDasharray={dashed ? '5 4' : undefined}
        strokeLinecap="round"
        opacity={active || blocked ? 0.95 : 0.72}
      />
      {label && (
        <g transform={`translate(${midX}, ${midY})`}>
          <rect
            x={-(label.length * 3.4 + 8)}
            y={-9}
            width={label.length * 6.8 + 16}
            height={17}
            rx={8}
            fill="var(--bg-card)"
            stroke="var(--border-subtle)"
            strokeWidth={1}
          />
          <text
            x={0}
            y={3}
            textAnchor="middle"
            fontSize="10"
            fontWeight="500"
            fill="var(--text-muted)"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
}
