'use client';

import { interpolatePolyline, TONE_VARS, type NodeTone, type Point2D } from './geometry';
import { Pill, type PillTone } from './Pill';

export interface PacketProps {
  points: Point2D[];
  progress: number;
  tone?: PillTone;
  pill?: string;
  reducedMotion?: boolean;
}

function resolveGlowColor(tone: PillTone): string {
  if (tone === 'neutral') return '#2563eb';
  return TONE_VARS[tone as NodeTone].stroke;
}

export function Packet({
  points,
  progress,
  tone = 'blue',
  pill,
  reducedMotion = false,
}: PacketProps) {
  if (points.length === 0) return null;

  // Under reduced motion, place static indicator clear of middle nodes and midpoint connector labels.
  const effectiveProgress = reducedMotion ? (points.length >= 3 ? 0.76 : 0.72) : progress;
  const pos = interpolatePolyline(points, effectiveProgress);
  const color = resolveGlowColor(tone);

  return (
    <g aria-label={pill ? `Packet ${pill}` : 'Network packet'}>
      {/* Outer soft glow */}
      <circle cx={pos.x} cy={pos.y} r={11} fill={color} fillOpacity={0.22} />
      {/* Middle pulse halo */}
      <circle cx={pos.x} cy={pos.y} r={6.5} fill={color} fillOpacity={0.45} />
      {/* Core glowing packet dot */}
      <circle cx={pos.x} cy={pos.y} r={4} fill={color} stroke="#ffffff" strokeWidth={1.3} />

      {/* Riding pill label directly above packet */}
      {pill && <Pill variant="svg" label={pill} tone={tone} x={pos.x} y={pos.y - 20} />}
    </g>
  );
}
