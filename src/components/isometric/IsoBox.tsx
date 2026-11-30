'use client';

import { motion } from 'framer-motion';
import {
  DEFAULT_TONE_BY_KIND,
  TONE_VARS,
  getIsoBoxPolygons,
  type NodeKind,
  type NodeTone,
} from './geometry';
import { ProgressBar } from './ProgressBar';

export type NodeVisualState = 'idle' | 'highlighted' | 'alert' | 'blocked';

export interface IsoBoxProps {
  id?: string;
  kind: NodeKind;
  label: string;
  sub?: string;
  x: number;
  y: number;
  tone?: NodeTone;
  state?: NodeVisualState;
  visible?: boolean;
  progress?: {
    label: string;
    value: number;
    max?: number;
  };
}

function NodeGlyph({ kind, color }: { kind: NodeKind; color: string }) {
  const strokeProps = {
    stroke: color,
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  switch (kind) {
    case 'user':
      return (
        <g>
          <circle cx="0" cy="-4.5" r="3.6" {...strokeProps} />
          <path d="M-6.5 6 C-6.5 1.8, 6.5 1.8, 6.5 6" {...strokeProps} />
        </g>
      );
    case 'laptop':
      return (
        <g>
          <rect x="-6.5" y="-5.5" width="13" height="8" rx="1.2" {...strokeProps} />
          <path d="M-8.5 5 L8.5 5" {...strokeProps} />
        </g>
      );
    case 'server':
      return (
        <g>
          <rect x="-7" y="-6.5" width="14" height="5" rx="1" {...strokeProps} />
          <rect x="-7" y="0.5" width="14" height="5" rx="1" {...strokeProps} />
          <circle cx="-4" cy="-4" r="0.8" fill={color} />
          <circle cx="-4" cy="3" r="0.8" fill={color} />
        </g>
      );
    case 'firewall':
      return (
        <g>
          <rect x="-7.5" y="-6" width="15" height="12" rx="1.2" {...strokeProps} />
          <path d="M-7.5 0 L7.5 0 M0 -6 L0 0 M-3.5 0 L-3.5 6 M3.5 0 L3.5 6" {...strokeProps} />
        </g>
      );
    case 'router':
      return (
        <g>
          <circle cx="0" cy="0" r="6.8" {...strokeProps} />
          <path d="M-3.5 0 L3.5 0 M0 -3.5 L0 3.5" {...strokeProps} />
          <path d="M1.8 -1.8 L3.5 0 L1.8 1.8 M-1.8 -1.8 L-3.5 0 L-1.8 1.8" {...strokeProps} />
        </g>
      );
    case 'switch':
      return (
        <g>
          <rect x="-7.5" y="-4.5" width="15" height="9" rx="1.2" {...strokeProps} />
          <path d="M-4.5 -1.5 L4.5 -1.5 M2.8 -3 L4.5 -1.5 L2.8 0" {...strokeProps} />
          <path d="M4.5 1.8 L-4.5 1.8 M-2.8 0.3 L-4.5 1.8 L-2.8 3.3" {...strokeProps} />
        </g>
      );
    case 'database':
      return (
        <g>
          <ellipse cx="0" cy="-4.5" rx="6.5" ry="2.5" {...strokeProps} />
          <path d="M-6.5 -4.5 L-6.5 4.5 C-6.5 6.2, 6.5 6.2, 6.5 4.5 L6.5 -4.5" {...strokeProps} />
          <path d="M-6.5 0 C-6.5 1.7, 6.5 1.7, 6.5 0" {...strokeProps} />
        </g>
      );
    case 'siem':
      return (
        <g>
          <path
            d="M0 -7 L6.5 -4 L6.5 1 C6.5 4.5, 3.5 6.8, 0 8 C-3.5 6.8, -6.5 4.5, -6.5 1 L-6.5 -4 Z"
            {...strokeProps}
          />
          <path d="M-3 0.5 L-0.8 2.8 L3.5 -2" {...strokeProps} />
        </g>
      );
    case 'attacker':
      return (
        <g>
          <path d="M0 -7 L7 5.5 L-7 5.5 Z" {...strokeProps} />
          <path d="M0 -2.5 L0 1.5" {...strokeProps} />
          <circle cx="0" cy="3.6" r="0.8" fill={color} />
        </g>
      );
    case 'cloud':
      return (
        <g>
          <path
            d="M-4.5 4.5 H5 C6.9 4.5, 8 3, 8 1.5 C8 0, 6.8 -1.2, 5.2 -1.3 C4.6 -4, 2.2 -5.8, -0.5 -5.5 C-3 -5.2, -4.8 -3.3, -5 -1 C-6.6 -0.7, -7.8 0.6, -7.8 2.1 C-7.8 3.5, -6.4 4.5, -4.5 4.5 Z"
            {...strokeProps}
          />
        </g>
      );
    case 'access-point':
      return (
        <g>
          <circle cx="0" cy="3.5" r="1.5" fill={color} />
          <path d="M-3.5 0.5 C-1.6 -1.5, 1.6 -1.5, 3.5 0.5" {...strokeProps} />
          <path d="M-6.5 -2.5 C-2.8 -6, 2.8 -6, 6.5 -2.5" {...strokeProps} />
        </g>
      );
  }
}

export function IsoBox({
  kind,
  label,
  sub,
  x,
  y,
  tone,
  state = 'idle',
  visible = true,
  progress,
}: IsoBoxProps) {
  if (!visible) return null;

  const resolvedTone = tone ?? DEFAULT_TONE_BY_KIND[kind];
  const palette = TONE_VARS[resolvedTone];
  const poly = getIsoBoxPolygons(x, y);

  const haloColor =
    state === 'alert'
      ? '#dc2626'
      : state === 'blocked'
        ? '#ea580c'
        : state === 'highlighted'
          ? 'var(--accent-primary)'
          : null;

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: state === 'highlighted' ? 1.03 : 1 }}
      transition={{ duration: 0.25 }}
      style={{ transformOrigin: `${x}px ${y}px` }}
      role="img"
      aria-label={`${label}${sub ? `, ${sub}` : ''}`}
    >
      {/* Soft isometric ground shadow */}
      <polygon points={poly.shadowDiamond} fill="rgba(15, 23, 42, 0.08)" />

      {/* Active state halo (highlight / alert / blocked) */}
      {haloColor && (
        <polygon
          points={poly.highlightRing}
          fill="none"
          stroke={haloColor}
          strokeWidth={state === 'alert' ? 2.5 : 2}
          strokeDasharray={state === 'blocked' ? '5 3' : undefined}
          opacity={0.9}
        />
      )}

      {/* Isometric 3D prism faces */}
      <polygon
        points={poly.leftFace}
        fill={palette.left}
        stroke={palette.stroke}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <polygon
        points={poly.rightFace}
        fill={palette.right}
        stroke={palette.stroke}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <polygon
        points={poly.topFace}
        fill={palette.top}
        stroke={palette.stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Icon glyph centered on top face */}
      <g transform={`translate(${poly.topCenter.x}, ${poly.topCenter.y}) scale(1, 0.78)`}>
        <NodeGlyph kind={kind} color={palette.text} />
      </g>

      {/* Blocked X badge on corner */}
      {state === 'blocked' && (
        <g transform={`translate(${x + 38}, ${y - 26})`}>
          <circle r="9" fill="#dc2626" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" stroke="#ffffff" strokeWidth="2" />
        </g>
      )}

      {/* Alert pulse badge on corner */}
      {state === 'alert' && (
        <g transform={`translate(${x + 38}, ${y - 26})`}>
          <circle r="9" fill="#d97706" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M0 -4 L0 1" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="4" r="1.1" fill="#ffffff" />
        </g>
      )}

      {/* Primary Label */}
      <text
        x={x}
        y={poly.bottomCenter.y + 18}
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="var(--text-primary)"
        style={{ fontFamily: 'var(--font-sans)' }}
      >
        {label}
      </text>

      {/* Secondary Sub-label */}
      {sub && (
        <text
          x={x}
          y={poly.bottomCenter.y + 33}
          textAnchor="middle"
          fontSize="11"
          fontWeight="500"
          fill="var(--text-secondary)"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {sub}
        </text>
      )}

      {/* Optional Progress Bar beneath component */}
      {progress && (
        <ProgressBar
          variant="svg"
          x={x - 56}
          y={poly.bottomCenter.y + (sub ? 50 : 32)}
          width={112}
          label={progress.label}
          value={progress.value}
          max={progress.max}
          tone={resolvedTone}
        />
      )}
    </motion.g>
  );
}
